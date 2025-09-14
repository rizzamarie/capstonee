import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  FaUserCircle,
  FaHome,
  FaMap,
  FaBox,
  FaTags,
  FaPowerOff,
  FaTabletAlt,
  FaUsers,
  FaListAlt,
  FaBoxes,
} from 'react-icons/fa';

const theme = {
  colors: {
    primary: '#0d47a1',
    primaryHover: '#1565c0',
    accent: '#00bcd4',
    surface: '#ffffff',
    surfaceAlt: '#f9fbff',
    border: '#e3e8ff',
    shadow: '0 6px 18px rgba(13, 71, 161, 0.12)',
    text: '#111827',
    textMuted: '#6b7280',
    success: '#16a34a',
    warning: '#f59e0b',
    danger: '#dc2626',
    inStock: '#4caf50',
    lowStock: '#f44336',
    outOfStock: '#9e0b0f',
  },
};

function Dashboard() {
  const [inventory, setInventory] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mapData, setMapData] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [zoom, setZoom] = useState(0.5);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchInventory();
    fetchUsers();
    fetchCategories();
    fetchKioskMap();
    const storedEmail = localStorage.getItem('currentUserEmail');
    if (storedEmail) setCurrentUser({ email: storedEmail });
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/products');
      setInventory(res.data);
    } catch (err) {
      console.error('Error fetching inventory:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchKioskMap = async () => {
    try {
      const res = await axios.get('http://localhost:5000/maps');
      const kioskMap = res.data.find((m) => m.isKioskMap);
      setMapData(kioskMap);
    } catch (err) {
      console.error('Failed to fetch kiosk map:', err);
    }
  };

  const countStatuses = () => {
    let low = 0, inStock = 0, out = 0;
    inventory.forEach(item => {
      const status = getStatus(item.stockQty).label;
      if (status === 'LOW STOCK') low++;
      else if (status === 'IN STOCK') inStock++;
      else if (status === 'OUT OF STOCK') out++;
    });
    return { low, inStock, out };
  };

  const statuses = countStatuses();

  // Function to handle low stock product click
  const handleLowStockProductClick = (product) => {
    localStorage.setItem('highlightProductId', product._id);
    localStorage.setItem('highlightProductName', product.name);
    navigate('/invent');
  };

  const currentPath = location.pathname;

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif', overflow: 'hidden', background: 'linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%)', letterSpacing: '0.2px' }}>
      {/* Sidebar */}
      <div style={sidebarStyle}>
        <div style={iconGroupStyle}>
          {sidebarItem(
            '/users',
            <FaUserCircle size={22} color={currentPath === '/users' ? '#ffffff' : theme.colors.primary} />,
            currentUser?.email || 'User',
            currentPath === '/users'
          )}
          {sidebarItem(
            '/dashboard',
            <FaHome size={22} color={currentPath === '/dashboard' ? '#ffffff' : theme.colors.primary} />,
            'Dashboard',
            currentPath === '/dashboard'
          )}
          {sidebarItem(
            '/map-display',
            <FaMap size={22} color={currentPath === '/map-display' ? '#ffffff' : theme.colors.primary} />,
            'Map',
            currentPath === '/map-display'
          )}
          {sidebarItem(
            '/invent',
            <FaBox size={22} color={currentPath === '/invent' ? '#ffffff' : theme.colors.primary} />,
            'Inventory',
            currentPath === '/invent'
          )}
          {sidebarItem(
            '/kiosk',
            <FaTabletAlt size={22} color={currentPath === '/kiosk' ? '#ffffff' : theme.colors.primary} />,
            'Kiosk',
            currentPath === '/kiosk'
          )}
        </div>
        <div>
          {sidebarItem(
            '/login',
            <FaPowerOff size={22} color={currentPath === '/login' ? '#ffffff' : theme.colors.primary} />,
            'Logout',
            currentPath === '/login'
          )}
        </div>
      </div>

      {/* Main Panel */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        padding: '30px', 
        marginLeft: '230px',
        height: '100vh',
        overflow: 'hidden'
      }}>
        <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FaHome size={28} color={theme.colors.primary} />
            <span style={{ fontWeight: 800, fontSize: '32px', color: theme.colors.primary }}>Dashboard</span>
          </div>

          {/* Dashboard Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '24px', 
            marginBottom: '32px',
            width: '100%'
          }}>
            <DashboardCard
              icon={<FaBoxes size={28} color="#2196f3" />}
              count={inventory.length}
              label="Total Products"
              percent={inventory.length}
              percentColor={theme.colors.primary}
              statusBreakdown={statuses}
              productStatusList={inventory}
              modalTitle="Product Status"
              emptyMessage="No products in inventory."
              borderColor="#2196f3"
            />
            <DashboardCard
              icon={<FaUsers size={28} color="#4caf50" />}
              count={users.length}
              label="Active Users"
              percent={users.length}
              percentColor="#4caf50" 
              modalTitle="User List"
              modalItems={users.map((u) => ({ label: u.email }))}
              emptyMessage="No users found."
              borderColor="#4caf50"
            />
            <DashboardCard
              icon={<FaListAlt size={28} color="#ff9800" />}
              count={categories.length}
              label="Categories"
              percent={categories.length}
              percentColor="#ff9800" 
              modalTitle="File Categories"
              modalItems={categories.map((c) => ({ label: c.name }))}
              emptyMessage="No categories available."
              borderColor="#ff9800"
            />
            <DashboardCard
              icon={<FaTabletAlt size={28} color="#e74c3c" />}
              count={statuses.low}
              label="Low Stock Items"
              percent={statuses.low}
              percentColor="#e74c3c"
              modalTitle="Low Stock Products"
              modalItems={inventory
                .filter((item) => getStatus(item.stockQty).label === 'LOW STOCK')
                .map((item) => {
                  const status = getStatus(item.stockQty);
                  return {
                    label: item.name,
                    status: status.label,
                    color: status.color,
                    product: item,
                  };
                })}
              emptyMessage="All products are well stocked."
              onProductClick={handleLowStockProductClick}
              borderColor="#e74c3c"
            />
          </div>

          {/* Map Section */}
          <div style={{
            background: theme.colors.surface,
            borderRadius: '16px',
            border: `2px solid ${theme.colors.primary}`,
            boxShadow: '0 8px 32px rgba(13, 71, 161, 0.15)',
            padding: '32px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            margin: '0 auto',
            minHeight: '200px'
          }}>
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: `${theme.colors.primary}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                border: `3px solid ${theme.colors.primary}`
              }}>
                <FaMap size={40} color={theme.colors.primary} />
              </div>
              <h3 style={{ 
                fontSize: '28px', 
                fontWeight: 800, 
                color: theme.colors.primary, 
                marginBottom: '12px',
                letterSpacing: '-0.5px'
              }}>
                Interactive Map
              </h3>
              <p style={{ 
                fontSize: '16px', 
                color: theme.colors.textMuted, 
                marginBottom: '32px',
                lineHeight: '1.5',
                maxWidth: '400px'
              }}>
                Access the complete interactive map layout to view and manage your inventory locations
              </p>
              <button
                onClick={() => setShowMapModal(true)}
                style={{
                  padding: '16px 32px',
                  fontSize: '16px',
                  fontWeight: '700',
                  backgroundColor: theme.colors.primary,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 16px rgba(13, 71, 161, 0.3)',
                  fontFamily: 'inherit',
                  outlineOffset: '2px',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={(e) => { 
                  e.target.style.backgroundColor = theme.colors.primaryHover; 
                  e.target.style.transform = 'translateY(-2px)'; 
                  e.target.style.boxShadow = '0 8px 24px rgba(13, 71, 161, 0.4)';
                }}
                onMouseLeave={(e) => { 
                  e.target.style.backgroundColor = theme.colors.primary; 
                  e.target.style.transform = 'translateY(0)'; 
                  e.target.style.boxShadow = '0 4px 16px rgba(13, 71, 161, 0.3)';
                }}
                onMouseDown={(e) => { e.target.style.transform = 'translateY(0)'; }}
              >
                View Map
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Map Modal */}
      {showMapModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px"
          }}
        >
          {/* ...modal content here... */}
        </div>
      )}
    </div>
  );
}

// Move getStatus function outside
const getStatus = (qty) => {
  if (qty === 0) return { label: 'OUT OF STOCK', color: '#9e0b0f' };
  if (qty < 50) return { label: 'LOW STOCK', color: '#f44336' };
  return { label: 'IN STOCK', color: '#4caf50' };
};

/* Dashboard Card */
function DashboardCard({
  icon,
  count,
  label,
  percent,
  percentColor,
  statusBreakdown,
  productStatusList,
  modalTitle = "Details",
  modalItems = [],
  emptyMessage = "No data available.",
  borderColor = "#ccc",
  onProductClick,
}) {
  const [animatedCount, setAnimatedCount] = useState(0);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let start = 0;
    const duration = 700;
    const increment = Math.ceil(count / (duration / 30));
    const interval = setInterval(() => {
      start += increment;
      if (start >= count) {
        start = count;
        clearInterval(interval);
      }
      setAnimatedCount(start);
    }, 30);
    return () => clearInterval(interval);
  }, [count]);

  const handleCardClick = () => {
    setShowModal(true);
  };

  const combinedItems =
    productStatusList?.length > 0
      ? productStatusList
      : modalItems ?? [];

  return (
    <>
      <div
        onClick={handleCardClick}
        style={{
          backgroundColor: theme.colors.surface,
          padding: "28px",
          borderRadius: "16px",
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          minHeight: "180px",
          border: `2px solid ${borderColor}20`,
          cursor: (productStatusList?.length || modalItems?.length) ? "pointer" : "default",
          transition: "all 0.3s ease",
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseEnter={(e) => { 
          e.currentTarget.style.transform = 'translateY(-4px)'; 
          e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.15)';
          e.currentTarget.style.borderColor = borderColor;
        }}
        onMouseLeave={(e) => { 
          e.currentTarget.style.transform = 'translateY(0)'; 
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          e.currentTarget.style.borderColor = `${borderColor}20`;
        }}
      >
        {/* Icon and Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "20px" }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '12px',
            backgroundColor: `${borderColor}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px solid ${borderColor}30`
          }}>
            {icon}
          </div>
          <div style={{
            fontSize: "12px",
            fontWeight: "600",
            color: percentColor,
            backgroundColor: `${percentColor}15`,
            padding: "6px 12px",
            borderRadius: "20px",
            border: `1px solid ${percentColor}30`
          }}>
            {percent}%
          </div>
        </div>

        {/* Content */}
        <div>
          <div style={{ fontSize: "36px", fontWeight: "800", color: theme.colors.text, marginBottom: "8px", lineHeight: "1" }}>
            {animatedCount}
          </div>
          <div style={{ 
            color: theme.colors.textMuted, 
            fontSize: '16px', 
            fontWeight: '600',
            letterSpacing: '0.3px'
          }}>
            {label}
          </div>
        </div>

        {/* Status Breakdown */}
        {statusBreakdown && (
          <div style={{ 
            marginTop: "20px", 
            padding: "16px",
            backgroundColor: `${theme.colors.primary}05`,
            borderRadius: "12px",
            border: `1px solid ${theme.colors.primary}15`
          }}>
            <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "8px", color: theme.colors.text }}>
              Stock Status
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: theme.colors.inStock }}></div>
                <span style={{ color: theme.colors.textMuted }}>In Stock: <strong style={{ color: theme.colors.inStock }}>{statusBreakdown.inStock}</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: theme.colors.lowStock }}></div>
                <span style={{ color: theme.colors.textMuted }}>Low: <strong style={{ color: theme.colors.lowStock }}>{statusBreakdown.low}</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: theme.colors.outOfStock }}></div>
                <span style={{ color: theme.colors.textMuted }}>Out: <strong style={{ color: theme.colors.outOfStock }}>{statusBreakdown.out}</strong></span>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div
          style={{
            marginTop: "20px",
            fontSize: "14px",
            color: percentColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              height: "8px",
              width: "100%",
              backgroundColor: "#f0f0f0",
              borderRadius: "6px",
              overflow: "hidden",
              marginRight: "12px"
            }}
          >
            <div
              style={{
                width: `${Math.min(100, percent)}%`,
                height: "100%",
                backgroundColor: percentColor,
                transition: "width 0.8s ease-in-out",
                borderRadius: "6px"
              }}
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: "16px",
              padding: "0",
              width: "450px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              position: "relative",
              border: `2px solid ${theme.colors.primary}`,
            }}
          >
            <div
              style={{
                position: 'sticky',
                top: 0,
                backgroundColor: theme.colors.surfaceAlt,
                padding: '20px 24px',
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `2px solid ${theme.colors.primary}`,
                borderRadius: '16px 16px 0 0'
              }}
            >
              <h3 style={{ margin: 0, color: theme.colors.primary, fontSize: '20px', fontWeight: 800 }}>{modalTitle}</h3>

              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#808080',
                  fontWeight: 'bold',
                  transition: 'all 0.2s ease',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => { 
                  e.currentTarget.style.color = '#374151'; 
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.transform = 'scale(1.1)'; 
                }}
                onMouseLeave={(e) => { 
                  e.currentTarget.style.color = '#808080'; 
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.transform = 'scale(1)'; 
                }}
              >
                &times;
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              {combinedItems.length > 0 ? (
                combinedItems.map((item, idx) => {
                  if (productStatusList?.length > 0) {
                    const status = getStatus(item.stockQty);
                    return (
                      <div
                        key={item._id || idx}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "16px 20px",
                          backgroundColor: theme.colors.surfaceAlt,
                          borderRadius: "12px",
                          fontSize: "14px",
                          marginBottom: "12px",
                          border: `1px solid ${theme.colors.accent}30`,
                          transition: "all 0.2s ease"
                        }}
                      >
                        <span style={{ fontWeight: "600" }}>{item.name}</span>
                        <span style={{ 
                          fontWeight: "700", 
                          color: status.color,
                          backgroundColor: `${status.color}15`,
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px"
                        }}>
                          {status.label}
                        </span>
                      </div>
                    );
                  } else {
                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          if (onProductClick && item.product) {
                            onProductClick(item.product);
                            setShowModal(false);
                          }
                        }}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "16px 20px",
                          backgroundColor: theme.colors.surfaceAlt,
                          borderRadius: "12px",
                          fontSize: "14px",
                          marginBottom: "12px",
                          border: `1px solid ${theme.colors.accent}30`,
                          cursor: onProductClick && item.product ? "pointer" : "default",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          if (onProductClick && item.product) {
                            e.currentTarget.style.backgroundColor = "#e3f2fd";
                            e.currentTarget.style.transform = "translateX(4px)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (onProductClick && item.product) {
                            e.currentTarget.style.backgroundColor = theme.colors.surfaceAlt;
                            e.currentTarget.style.transform = "translateX(0)";
                          }
                        }}
                      >
                        <span style={{ fontWeight: "600" }}>{item.label}</span>
                        {item.status && (
                          <span style={{ 
                            fontWeight: "700", 
                            color: item.color,
                            backgroundColor: `${item.color}15`,
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px"
                          }}>
                            {item.status}
                          </span>
                        )}
                      </div>
                    );
                  }
                })
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    color: "#999",
                    fontStyle: "italic",
                    padding: "40px 20px",
                    fontSize: "16px"
                  }}
                >
                  {emptyMessage || "Not available."}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const sidebarItem = (path, icon, label, isActive = false) => {
  const base = {
    ...sidebarLink,
    ...(isActive ? {
      backgroundColor: theme.colors.primary,
      color: '#ffffff',
      borderColor: theme.colors.primary,
      boxShadow: '0 6px 14px rgba(13,71,161,0.18)'
    } : {})
  };

  return (
    <Link
      to={path}
      aria-current={isActive ? 'page' : undefined}
      style={base}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.boxShadow = '0 8px 16px rgba(13,71,161,0.10)';
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.borderColor = theme.colors.border;
          e.currentTarget.style.backgroundColor = '#ffffff';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(13, 71, 161, 0.04)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.borderColor = theme.colors.border;
          e.currentTarget.style.backgroundColor = '#ffffff';
        }
      }}
    >
      <div style={iconWrapper}>{icon}</div>
      <span style={{ ...labelStyle, color: isActive ? '#ffffff' : sidebarLink.color }}>{label}</span>
    </Link>
  );
};

const sidebarStyle = {
  width: '230px',
  background: 'linear-gradient(180deg, #ffffff 0%, #f5f9ff 100%)',
  borderRight: `1px solid ${theme.colors.border}`,
  boxShadow: '2px 0 14px rgba(13, 71, 161, 0.06)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: '20px 12px',
};

const iconGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
};

const sidebarLink = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '10px',
  textDecoration: 'none',
  color: theme.colors.text,
  borderRadius: '10px',
  border: `1px solid ${theme.colors.border}`,
  backgroundColor: theme.colors.surface,
  transition: 'transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease',
  boxShadow: '0 2px 8px rgba(13, 71, 161, 0.04)'
};

const iconWrapper = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const labelStyle = {
  fontSize: '15px',
  fontWeight: 700,
};

const zoomButtonStyle = {
  padding: '6px 12px',
  fontSize: '14px',
  backgroundColor: '#0066ff',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
};

export default Dashboard;