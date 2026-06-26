'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/layout/AdminShell';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '@/lib/api';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { name:'', name_hi:'', category_id:'', sku:'', brand:'', description:'', price:'', mrp:'', stock:'', min_stock:'5', unit:'piece', image_url:'', is_featured:false, is_active:true };

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<null|'add'|'edit'>(null);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [delConfirm, setDelConfirm] = useState<string|null>(null);

  const load = () => {
    getProducts({ search, limit:50 }).then(r=>setProducts(r.data.data.products||[])).catch(()=>{});
  };

  useEffect(() => { getCategories().then(r=>setCategories(r.data.data||[])).catch(()=>{}); }, []);
  useEffect(() => { load(); }, [search]);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal('add'); };
  const openEdit = (p: any) => {
    setForm({ ...p, price: p.price+'', mrp: p.mrp||'', stock: p.stock+'', min_stock: p.min_stock+'', is_featured: p.is_featured, is_active: p.is_active });
    setEditing(p);
    setModal('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price) return toast.error('Name and price required');
    setLoading(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), mrp: form.mrp ? parseFloat(form.mrp) : null, stock: parseInt(form.stock)||0, min_stock: parseInt(form.min_stock)||5 };
      if (modal === 'add') {
        await createProduct(payload);
        toast.success('Product created!');
      } else {
        await updateProduct(editing.id, payload);
        toast.success('Product updated!');
      }
      setModal(null);
      load();
    } catch { toast.error('Failed to save product'); }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    try { await deleteProduct(id); toast.success('Product deleted'); load(); } catch { toast.error('Failed'); }
    setDelConfirm(null);
  };

  const set = (k: string, v: any) => setForm((f:any) => ({ ...f, [k]: v }));

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-7">
        <div><h1 className="text-2xl font-bold text-dark">Products</h1><p className="text-sm text-gray-500">{products.length} products in catalog</p></div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16}/>Add Product</button>
      </div>

      {/* Search */}
      <div className="card p-4 mb-6 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pl-9" placeholder="Search by name, SKU..." value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr>
            <th className="th">Product</th><th className="th">SKU</th><th className="th">Category</th>
            <th className="th">Price</th><th className="th">Stock</th><th className="th">Status</th><th className="th">Actions</th>
          </tr></thead>
          <tbody>
            {products.map(p=>(
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="td">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                      {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover rounded-lg"/> : '⚡'}
                    </div>
                    <div><div className="font-semibold text-sm">{p.name}</div><div className="text-xs text-gray-400">{p.brand||''}</div></div>
                  </div>
                </td>
                <td className="td text-xs font-mono text-gray-500">{p.sku||'—'}</td>
                <td className="td text-xs">{p.category_name||'—'}</td>
                <td className="td font-bold">₹{p.price}</td>
                <td className="td">
                  <span className={p.stock===0?'badge-red':p.stock<=p.min_stock?'badge-yellow':'badge-green'}>{p.stock}</span>
                </td>
                <td className="td">
                  <span className={p.is_active?'badge-green':'badge-red'}>{p.is_active?'Active':'Inactive'}</span>
                </td>
                <td className="td">
                  <div className="flex gap-2">
                    <button onClick={()=>openEdit(p)} className="btn-ghost px-2 py-1.5"><Pencil size={14}/></button>
                    <button onClick={()=>setDelConfirm(p.id)} className="btn px-2 py-1.5 bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={14}/></button>
                  </div>
                </td>
              </tr>
            ))}
            {!products.length && <tr><td colSpan={7} className="td text-center py-10 text-gray-400">No products found</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-bold text-lg">{modal==='add'?'Add New Product':'Edit Product'}</h2>
              <button onClick={()=>setModal(null)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="label">Product Name *</label><input className="input" value={form.name} onChange={e=>set('name',e.target.value)} required/></div>
                <div className="col-span-2"><label className="label">Name in Hindi</label><input className="input" value={form.name_hi} onChange={e=>set('name_hi',e.target.value)} placeholder="हिंदी में नाम"/></div>
                <div><label className="label">Category</label>
                  <select className="input" value={form.category_id} onChange={e=>set('category_id',e.target.value)}>
                    <option value="">Select category</option>
                    {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div><label className="label">SKU</label><input className="input" value={form.sku} onChange={e=>set('sku',e.target.value)} placeholder="LGT001"/></div>
                <div><label className="label">Price (₹) *</label><input type="number" className="input" value={form.price} onChange={e=>set('price',e.target.value)} required min="0"/></div>
                <div><label className="label">MRP (₹)</label><input type="number" className="input" value={form.mrp} onChange={e=>set('mrp',e.target.value)} min="0"/></div>
                <div><label className="label">Stock Qty</label><input type="number" className="input" value={form.stock} onChange={e=>set('stock',e.target.value)} min="0"/></div>
                <div><label className="label">Min Stock Alert</label><input type="number" className="input" value={form.min_stock} onChange={e=>set('min_stock',e.target.value)} min="0"/></div>
                <div><label className="label">Brand</label><input className="input" value={form.brand} onChange={e=>set('brand',e.target.value)}/></div>
                <div><label className="label">Unit</label>
                  <select className="input" value={form.unit} onChange={e=>set('unit',e.target.value)}>
                    {['piece','meter','roll','set','kg','litre'].map(u=><option key={u}>{u}</option>)}
                  </select>
                </div>
                <div className="col-span-2"><label className="label">Image URL (Cloudinary)</label><input className="input" value={form.image_url} onChange={e=>set('image_url',e.target.value)} placeholder="https://res.cloudinary.com/..."/></div>
                <div className="col-span-2"><label className="label">Description</label><textarea className="input" rows={3} value={form.description} onChange={e=>set('description',e.target.value)}/></div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="featured" checked={form.is_featured} onChange={e=>set('is_featured',e.target.checked)} className="accent-primary w-4 h-4"/>
                  <label htmlFor="featured" className="text-sm font-medium cursor-pointer">Featured product</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="active" checked={form.is_active} onChange={e=>set('is_active',e.target.checked)} className="accent-primary w-4 h-4"/>
                  <label htmlFor="active" className="text-sm font-medium cursor-pointer">Active / Visible</label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center py-3 disabled:opacity-60">
                  {loading?'Saving...':modal==='add'?'Create Product':'Save Changes'}
                </button>
                <button type="button" onClick={()=>setModal(null)} className="btn-ghost flex-1 justify-center py-3">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-7 max-w-sm w-full text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="font-bold text-lg mb-2">Delete Product?</h3>
            <p className="text-gray-500 text-sm mb-6">This will hide the product from the shop. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={()=>handleDelete(delConfirm)} className="btn-danger flex-1 justify-center py-3">Delete</button>
              <button onClick={()=>setDelConfirm(null)} className="btn-ghost flex-1 justify-center py-3">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
