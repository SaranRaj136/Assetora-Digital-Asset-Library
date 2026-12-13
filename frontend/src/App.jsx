
import { useEffect, useState } from 'react';
import './App.css';
const API = 'https://assetora-digital-asset-library.onrender.com/api/assets';
function App() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const emptyForm = {
    name: '',
    type: '',
    license: '',
    description: ''
  };

  const [form, setForm] = useState(emptyForm);

  async function loadAssets(selectedLicense = filter) {
    try {
      setLoading(true);
      setError('');

      const url = selectedLicense
        ? `${API}?license=${encodeURIComponent(selectedLicense)}`
        : API;

      const response = await fetch(url);

      if (!response.ok) throw new Error('Unable to load assets');

      const data = await response.json();
      setAssets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssets('');
  }, []);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      const url = editingId
        ? `${API}/${editingId}`
        : API;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingId(null);

      await loadAssets();
    } catch (err) {
      setError(err.message);
    }
  }

  function editAsset(asset) {
    setForm({
      name: asset.name,
      type: asset.type,
      license: asset.license,
      description: asset.description || ''
    });

    setEditingId(asset.id);
    setShowForm(true);
    setError('');
  }

  async function deleteAsset(id) {
    if (!window.confirm('Delete this asset?')) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      await loadAssets();
    } catch (err) {
      setError(err.message);
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  const activeLicenses = new Set(
    assets.map(asset => asset.license)
  ).size;

  const categories = new Set(
    assets.map(asset => asset.type)
  ).size;

  const filteredAssets = assets.filter((asset) => {
  const search = searchTerm.toLowerCase();

  return (
    asset.name.toLowerCase().includes(search) ||
    asset.type.toLowerCase().includes(search) ||
    asset.license.toLowerCase().includes(search) ||
    asset.description.toLowerCase().includes(search)
  );
});

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>ASSETORA</h2>
        <p>ASSET MANAGEMENT</p>

        <nav>
          <div className="active">Dashboard</div>
          <div onClick={() => {
            setFilter('');
            loadAssets('');
          }}>All Assets</div>
        </nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>Asset Library</h1>
            <p>Manage and organize your digital assets.</p>
          </div>

          <button onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(true);
            setError('');
          }}>
            + Add Asset
          </button>
        </header>

        <section className="stats">
          <div className="stat">
            <span>Total Assets</span>
            <h2>{assets.length}</h2>
          </div>

          <div className="stat">
            <span>Active Licenses</span>
            <h2>{activeLicenses}</h2>
          </div>

          <div className="stat">
            <span>Asset Categories</span>
            <h2>{categories}</h2>
          </div>
        </section>

        {showForm && (
          <section className="form-card">
            <h2>{editingId ? 'Edit Asset' : 'Add New Asset'}</h2>

            <form onSubmit={handleSubmit}>
              <label>Asset Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter asset name"
                required
              />

              <label>Asset Type *</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                required
              >
                <option value="">Select type</option>
                <option value="Image">Image</option>
                <option value="Video">Video</option>
                <option value="Document">Document</option>
                <option value="Audio">Audio</option>
                <option value="Design">Design</option>
              </select>

              <label>License *</label>
              <select
                name="license"
                value={form.license}
                onChange={handleChange}
                required
              >
                <option value="">Select license</option>
                <option value="Free">Free</option>
                <option value="Commercial">Commercial</option>
                <option value="Personal">Personal</option>
                <option value="CC BY">CC BY</option>
                <option value="CC BY-SA">CC BY-SA</option>
              </select>

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter asset description"
              />

              <div className="form-actions">
                <button type="submit">
                  {editingId ? 'Update Asset' : 'Save Asset'}
                </button>

                <button type="button" className="cancel"
                  onClick={closeForm}>
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="assets">
          <div className="asset-heading">
  <h2>All Assets</h2>

  <input
    type="text"
    placeholder="Search assets..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={filter}
    onChange={(e) => {
      setFilter(e.target.value);
      loadAssets(e.target.value);
    }}
  ></select>


            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                loadAssets(e.target.value);
              }}
            >
              <option value="">All Licenses</option>
              <option value="Free">Free</option>
              <option value="Commercial">Commercial</option>
              <option value="Personal">Personal</option>
              <option value="CC BY">CC BY</option>
              <option value="CC BY-SA">CC BY-SA</option>
            </select>
          </div>

          {error && <p className="error">{error}</p>}

          {loading ? (
            <p>Loading assets...</p>
          ) : filteredAssets.length === 0 ? (
            <p className="empty">
              No assets found. Add your first asset!
            </p>
          ) : (
            <div className="asset-grid">
              {filteredAssets.map(asset => (
                <div className="asset-card" key={asset.id}>
                  <h3>{asset.name}</h3>
                  <p>Type: {asset.type}</p>
                  <p>License: {asset.license}</p>
                  <p>{asset.description}</p>

                  <div className="card-actions">
                    <button onClick={() => editAsset(asset)}>
                      Edit
                    </button>

                    <button className="delete"
                      onClick={() => deleteAsset(asset.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
