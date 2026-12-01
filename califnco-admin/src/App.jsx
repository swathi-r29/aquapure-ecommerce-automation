import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query } from 'firebase/firestore';
import { ShoppingBag, Users, Wrench, MessageSquare, Package, Trash2 } from 'lucide-react';

const sortByNewest = (docs) =>
  [...docs].sort((a, b) => {
    const ta = a.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER;
    const tb = b.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER;
    return tb - ta;
  });

export default function App() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [services, setServices] = useState([]);
  const [leads, setLeads] = useState([]);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderSort, setOrderSort] = useState('newest');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // 1. Listen for incoming orders in real time (newest first)
  useEffect(() => {
    const q = query(collection(db, 'orders'));
    const unsub = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(sortByNewest(docs));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 2. Listen for registered dealers in real time (newest first)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const docs = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(u => u.role === 'dealer');
      setDealers(sortByNewest(docs));
    });
    return () => unsub();
  }, []);

  // 3. Listen for service requests in real time (newest first)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'services'), (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setServices(sortByNewest(docs));
    });
    return () => unsub();
  }, []);

  // 4. Listen for AI-handled Instagram / DM leads in real time (newest first)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'leads'), (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setLeads(sortByNewest(docs));
    });
    return () => unsub();
  }, []);

  // 5. Listen for products in real time
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'products'), (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setProducts(docs);
    });
    return () => unsub();
  }, []);

  const updateProductPricing = async (id, ret, who, min) => {
    await updateDoc(doc(db, 'products', id), {
      ret: Number(ret),
      who: Number(who),
      min: Number(min)
    });
    setEditingProduct(null);
  };

  const clearAllLeads = async () => {
    await Promise.all(leads.map((l) => deleteDoc(doc(db, 'leads', l.id))));
  };

  const deleteSingleLead = async (id) => {
    await deleteDoc(doc(db, 'leads', id));
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
  };

  const updateDealerStatus = async (dealerId, newStatus) => {
    await updateDoc(doc(db, 'users', dealerId), { status: newStatus });
  };

  const updateServiceStatus = async (serviceId, newStatus) => {
    await updateDoc(doc(db, 'services', serviceId), { status: newStatus });
  };

  const visibleOrders = orders
    .filter((o) => orderStatusFilter === 'all' || (o.status || 'placed') === orderStatusFilter)
    .sort((a, b) => {
      if (orderSort === 'oldest') {
        return (a.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER) - (b.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER);
      }
      if (orderSort === 'amount_desc') {
        return Number(b.totalAmount || 0) - Number(a.totalAmount || 0);
      }
      if (orderSort === 'amount_asc') {
        return Number(a.totalAmount || 0) - Number(b.totalAmount || 0);
      }
      return (b.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER) - (a.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER);
    });

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col p-5">
        <h1 className="text-xl font-bold tracking-tight text-cyan-400 mb-8">Califnco Admin</h1>
        <nav className="space-y-2 flex-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === 'orders' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShoppingBag size={18} /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('dealers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === 'dealers' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users size={18} /> Dealer Requests ({dealers.filter(d => d.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === 'services' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Wrench size={18} /> Service Desk ({services.length})
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === 'leads' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MessageSquare size={18} /> AI Leads ({leads.length})
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              activeTab === 'products' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Package size={18} /> Products ({products.length})
          </button>
        </nav>
        <div className="text-xs text-slate-500">Live Firestore Listener Active</div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Orders</p>
            <p className="text-2xl font-bold mt-1 text-slate-900">{orders.length}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase">Pending Dealers</p>
            <p className="text-2xl font-bold mt-1 text-amber-600">
              {dealers.filter(d => d.status === 'pending').length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase">Active Service Tickets</p>
            <p className="text-2xl font-bold mt-1 text-blue-600">{services.length}</p>
          </div>
        </div>

        {/* Tab 1: Orders Monitor */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap gap-3 justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold text-slate-800">Incoming Orders Monitor</h2>
                <span className="text-xs bg-emerald-100 text-emerald-800 font-medium px-2.5 py-1 rounded-full">
                  Auto-syncing
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="border border-slate-300 bg-white text-xs rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="all">All Statuses ({orders.length})</option>
                  <option value="placed">Placed</option>
                  <option value="processing">Processing</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                </select>
                <select
                  value={orderSort}
                  onChange={(e) => setOrderSort(e.target.value)}
                  className="border border-slate-300 bg-white text-xs rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="amount_desc">Sort: Amount High → Low</option>
                  <option value="amount_asc">Sort: Amount Low → High</option>
                </select>
              </div>
            </div>
            {loading ? (
              <div className="p-10 text-center text-slate-400">
                Syncing orders from Firestore...
              </div>
            ) : visibleOrders.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                No matching orders found.
              </div>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer / Role</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/80">
                      <td className="p-4 font-mono text-xs">
                        <div className="font-semibold text-slate-800">{o.orderNumber || o.id}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {o.createdAt?.seconds
                            ? new Date(o.createdAt.seconds * 1000).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'Just now'}
                        </div>
                        {o.razorpayPaymentId && (
                          <div className="text-[11px] text-cyan-700 mt-0.5">
                            RZP Test: {o.razorpayPaymentId}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-slate-800">{o.customerName || 'Direct App User'}</div>
                        <div className="text-xs text-slate-400 capitalize">
                          {o.role || 'customer'} •{' '}
                          {o.paymentStatus === 'paid_test_mode'
                            ? 'Razorpay Test'
                            : o.paymentStatus === 'net30_credit'
                            ? 'Net-30 Credit'
                            : o.paymentStatus || 'COD'}
                        </div>
                      </td>
                      <td className="p-4 max-w-xs truncate">
                        {o.items?.map(i => `${i.name} (x${i.quantity})`).join(', ') || 'N/A'}
                      </td>
                      <td className="p-4 font-semibold text-slate-800">₹{o.totalAmount?.toLocaleString('en-IN') || 0}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                          o.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                          o.status === 'dispatched' ? 'bg-blue-100 text-blue-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {o.status || 'placed'}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={o.status || 'placed'}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          className="border border-slate-300 text-xs rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        >
                          <option value="placed">Placed</option>
                          <option value="processing">Processing</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Dealer Management */}
        {activeTab === 'dealers' && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">Dealer Verification & Approvals</h2>
            </div>
            {dealers.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                No dealer accounts registered yet.
              </div>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
                  <tr>
                    <th className="p-4">Dealer / Firm</th>
                    <th className="p-4">KYC & Tax Details</th>
                    <th className="p-4">Tier & Warehouse</th>
                    <th className="p-4">Verification Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dealers.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/80">
                      <td className="p-4">
                        <div className="font-medium text-slate-800">{d.name || 'Registered Dealer'}</div>
                        <div className="text-xs text-slate-500">{d.email}</div>
                        {d.phone && <div className="text-xs text-slate-400">{d.phone}</div>}
                      </td>
                      <td className="p-4 text-xs">
                        <div><span className="font-semibold">GSTIN:</span> {d.gstin || '—'}</div>
                        <div><span className="font-semibold">PAN:</span> {d.panOrLicence || '—'}</div>
                        <div><span className="font-semibold">Entity:</span> {d.entityType || '—'}</div>
                      </td>
                      <td className="p-4 text-xs max-w-xs">
                        <div className="font-semibold text-cyan-700">{d.targetTier || 'Standard'}</div>
                        <div className="text-slate-500 truncate">{d.warehouseAddress || '—'}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                          d.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          d.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {d.status || 'pending'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => updateDealerStatus(d.id, 'approved')}
                          className="px-3 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateDealerStatus(d.id, 'rejected')}
                          className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 3: Service Desk */}
        {activeTab === 'services' && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">Customer Service Desk</h2>
            </div>
            {services.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                No service requests booked yet.
              </div>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
                  <tr>
                    <th className="p-4">Ticket ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Issue Description</th>
                    <th className="p-4">Preferred Slot</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80">
                      <td className="p-4 font-mono text-xs">{s.id}</td>
                      <td className="p-4">
                        <div className="font-medium text-slate-800">{s.customerName || 'Customer'}</div>
                        {s.deliveryAddress && (
                          <div className="text-xs text-slate-400 max-w-[180px] truncate">{s.deliveryAddress}</div>
                        )}
                      </td>
                      <td className="p-4 max-w-sm">
                        {s.serviceType && (
                          <span className="inline-block text-[11px] font-semibold bg-cyan-50 text-cyan-700 px-2 py-0.5 rounded mr-1.5">
                            {s.serviceType}
                          </span>
                        )}
                        {s.issue || 'General Maintenance'}
                      </td>
                      <td className="p-4 text-xs">{s.preferredSlot || 'Anytime'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${
                          s.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {s.status || 'open'}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => updateServiceStatus(s.id, s.status === 'resolved' ? 'open' : 'resolved')}
                          className="text-xs text-cyan-600 hover:underline font-medium"
                        >
                          Toggle Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 4: AI Leads */}
        {activeTab === 'leads' && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-800">AI Auto-Replied Leads (Instagram / DM)</h2>
              <div className="flex items-center gap-3">
                {leads.length > 0 && (
                  <button
                    onClick={clearAllLeads}
                    className="flex items-center gap-1.5 text-xs bg-red-50 text-red-700 hover:bg-red-100 font-medium px-3 py-1.5 rounded-lg transition"
                  >
                    <Trash2 size={14} /> Clear Simulated Leads
                  </button>
                )}
                <span className="text-xs bg-cyan-100 text-cyan-800 font-medium px-2.5 py-1 rounded-full">
                  AI Bot Synced
                </span>
              </div>
            </div>
            {leads.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                No AI leads captured yet. Run califnco-lead-bot to simulate or receive DMs.
              </div>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
                  <tr>
                    <th className="p-4">Sender</th>
                    <th className="p-4">Intent</th>
                    <th className="p-4">Incoming Message</th>
                    <th className="p-4">AI Auto-Reply</th>
                    <th className="p-4">Provider</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/80">
                      <td className="p-4 font-medium text-slate-800">{l.senderHandle || 'Lead'}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 text-xs rounded-full font-medium bg-slate-100 text-slate-700">
                          {l.intent || 'general'}
                        </span>
                      </td>
                      <td className="p-4 max-w-xs">{l.message}</td>
                      <td className="p-4 max-w-md text-xs text-slate-700">{l.aiReply}</td>
                      <td className="p-4 font-mono text-xs text-slate-500">{l.provider || 'bot'}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => deleteSingleLead(l.id)}
                          className="text-xs text-red-600 hover:underline font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 5: Products & Inventory */}
        {activeTab === 'products' && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-800">Products & Pricing Catalog ({products.length})</h2>
              <span className="text-xs text-slate-500">Live Firestore Catalog</span>
            </div>
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
                <tr>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Retail (₹)</th>
                  <th className="p-4">Wholesale (₹)</th>
                  <th className="p-4">MOQ</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const isEditing = editingProduct?.id === p.id;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="p-4 font-medium text-slate-800">{p.name}</td>
                      <td className="p-4 text-xs">{p.cat}</td>
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingProduct.ret}
                            onChange={(e) => setEditingProduct({ ...editingProduct, ret: e.target.value })}
                            className="w-24 border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        ) : (
                          `₹${Number(p.ret || 0).toLocaleString('en-IN')}`
                        )}
                      </td>
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingProduct.who}
                            onChange={(e) => setEditingProduct({ ...editingProduct, who: e.target.value })}
                            className="w-24 border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        ) : (
                          `₹${Number(p.who || 0).toLocaleString('en-IN')}`
                        )}
                      </td>
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingProduct.min}
                            onChange={(e) => setEditingProduct({ ...editingProduct, min: e.target.value })}
                            className="w-16 border border-slate-300 rounded px-2 py-1 text-xs"
                          />
                        ) : (
                          `${p.min || 1} pcs`
                        )}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => updateProductPricing(p.id, editingProduct.ret, editingProduct.who, editingProduct.min)}
                              className="px-2.5 py-1 bg-cyan-600 text-white rounded text-xs font-medium"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingProduct(null)}
                              className="px-2.5 py-1 bg-slate-200 text-slate-700 rounded text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setEditingProduct({ id: p.id, ret: p.ret, who: p.who, min: p.min || 1 })}
                            className="text-xs text-cyan-600 hover:underline font-medium"
                          >
                            Edit Price
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}