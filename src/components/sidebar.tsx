import { Files, Search, ShieldCheck, Settings } from 'lucide-react';

interface SidebarProps {
  onMenuClick: (menu: string) => void;
  activeMenu: string;
}

export default function Sidebar({ onMenuClick, activeMenu }: SidebarProps) {
  const getIconStyle = (menuName: string) => ({
    marginBottom: '20px',
    cursor: 'pointer',
    color: activeMenu === menuName ? '#ffffff' : '#858585',
    transition: 'color 0.2s'
  });

  // Toggle panel off if the same menu is clicked again
  const handleToggle = (menu: string) => {
    onMenuClick(activeMenu === menu ? '' : menu);
  };

  return (
    <div style={{ width: '60px', height: '100vh', backgroundColor: '#1e1e1e', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px', borderRight: '1px solid #333' }}>
      <Files style={getIconStyle('files')} size={24} onClick={() => handleToggle('files')} />
      <Search style={getIconStyle('search')} size={24} onClick={() => handleToggle('search')} />
      <ShieldCheck style={getIconStyle('shield')} size={24} onClick={() => handleToggle('shield')} />
      <div style={{ marginTop: 'auto', marginBottom: '20px' }}>
        <Settings style={getIconStyle('settings')} size={24} onClick={() => handleToggle('settings')} />
      </div>
    </div>
  );
}