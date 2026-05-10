import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, Image } from 'lucide-react';

const emptyForm = { name: '', description: '', category: '', price: '', stock: '' };

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [total, setTotal]       = useState(0);
  const [search, setSearch]     = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(emptyForm);
  const [editing, setEditing]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const canEdit = ['admin', 'manager'].includes(user?.role);

  const fetchProducts = async () => {
    const { data } = await api.get(`/products?search=${search}`);
    setProducts(data.products);
    setTotal(data.total);
  };

  useEffect(() => { fetchProducts(); }, [search]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditing(null);
    setImageFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setForm({ name: p.name, description: p.description, category: p.category, price: p.price, stock: p.stock });
    setEditing(p._id);
    setImageFile(null);
    setImagePreview(p.imageUrl || null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('description', form.description);
      formData.append('price', String(form.price));
      formData.append('stock', String(form.stock));
      if (imageFile) formData.append('image', imageFile);

      if (editing) {
        await api.put(`/products/${editing}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product created');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Deleted'); fetchProducts(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Products</h1><p>{total} products in catalog</p></div>
        {canEdit && <button className="btn-primary" onClick={openCreate} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> Add Product</button>}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ position: 'relative', maxWidth: 320 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              {canEdit && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id}>
                <td>
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
                    : <div style={{ width: 40, height: 40, borderRadius: 6, background: 'var(--border)', display: 'grid', placeItems: 'center' }}><Image size={16} color="var(--muted)" /></div>
                  }
                </td>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td><span className="badge" style={{ background: '#6366f122', color: 'var(--accent)' }}>{p.category}</span></td>
                <td style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{p.sku}</td>
                <td>₹{Number(p.price).toLocaleString()}</td>
                <td><span style={{ color: p.stock < 10 ? 'var(--danger)' : 'var(--success)' }}>{p.stock}</span></td>
                {canEdit && (
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-outline" style={{ padding: '6px 10px' }} onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                    {user?.role === 'admin' && <button className="btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(p._id)}><Trash2 size={14} /></button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: '#00000088', display: 'grid', placeItems: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: 480 }}>
            <h2 style={{ marginBottom: 20 }}>{editing ? 'Edit Product' : 'New Product'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Product Image</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {imagePreview
                    ? <img src={imagePreview} alt="preview" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />
                    : <div style={{ width: 64, height: 64, borderRadius: 8, background: 'var(--border)', display: 'grid', placeItems: 'center' }}><Image size={20} color="var(--muted)" /></div>
                  }
                  <label style={{ cursor: 'pointer' }}>
                    <span className="btn-outline" style={{ padding: '6px 14px', fontSize: '0.82rem' }}>
                      {imagePreview ? 'Change Image' : 'Upload Image'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              {[['name','Name'],['category','Category'],['description','Description']].map(([key,label]) => (
                <div key={key}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>{label}</label>
                  <input required={key !== 'description'} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Price (₹)</label>
                  <input type="number" required min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Stock</label>
                  <input type="number" required min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}