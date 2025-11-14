import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { NAV_LINKS, SECONDARY_NAV_LINKS, SettingsIcon } from '../../constants';

interface SidebarProps {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  onHelpClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setOpen, onHelpClick }) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const location = useLocation();
  const navigate = useNavigate();

  // Effect to automatically open the active section on page load (desktop)
  useEffect(() => {
    if (window.innerWidth >= 1024) {
      const activeSection = NAV_LINKS.find(link => link.basePath && location.pathname.startsWith(link.basePath));
      if (activeSection) {
        setOpenSections(prev => ({ ...prev, [activeSection.name]: true }));
      }
    }
  }, [location.pathname]);

  const handleSectionClick = (sectionName: string, path?: string) => {
    // On desktop, toggle the section's open state
    if (window.innerWidth >= 1024) {
      setOpenSections(prev => ({ ...prev, [sectionName]: !prev[sectionName] }));
    }
    // On all screen sizes, navigate to the section's base page if a path is provided
    if (path) {
      navigate(path);
    }
  };
  
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
        {/* Branding Header */}
        <div className="flex items-center justify-between h-20 flex-shrink-0 px-4">
            <div className="flex items-center justify-center bg-gray-100 rounded-full py-3 px-4 w-full gap-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                    G
                </div>
                <h1 className="text-lg font-bold text-gray-800 truncate">Gayatri Timbers</h1>
            </div>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
        </div>
        
        {/* Main Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto overscroll-y-contain pb-16">
          {NAV_LINKS.map((link) => {
            if (link.subLinks) {
              const isSectionActive = link.basePath ? location.pathname.startsWith(link.basePath) : false;
              const isSectionOpen = !!openSections[link.name];

              return (
                <div key={link.name}>
                  <button
                    onClick={() => {
                      handleSectionClick(link.name, link.basePath);
                      if (window.innerWidth < 1024) setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 text-base rounded-xl transition-colors duration-300 text-left ${
                      isSectionActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center">
                      <link.icon className="w-7 h-7 mr-4" />
                      <span>{link.name}</span>
                       {link.hotkey && (
                          <kbd className="hidden lg:inline ml-3 text-xs font-mono text-gray-400 bg-gray-200/80 px-1.5 py-0.5 rounded-md">
                              Alt + {link.hotkey}
                          </kbd>
                      )}
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-300 hidden lg:inline-block ${isSectionOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <div className={`transition-[max-height] duration-500 ease-spring overflow-hidden hidden lg:block ${isSectionOpen ? 'max-h-96' : 'max-h-0'}`}>
                    <div className="pl-5 pt-2 pb-2 space-y-1 border-l-2 ml-5 border-gray-200/80">
                      {link.subLinks.map(subLink => (
                        <NavLink
                          key={subLink.name}
                          to={subLink.path}
                          onClick={() => window.innerWidth < 1024 && setOpen(false)}
                          className={({ isActive }) => 
                            `block px-4 py-1.5 text-sm rounded-lg transition-colors duration-200 ${
                              isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`
                          }
                        >
                          {subLink.name}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            const visibilityClass = link.name === 'Hotkeys' ? 'hidden lg:flex' : 'flex';

            return (
              <NavLink
                key={link.name}
                to={link.path!}
                onClick={() => window.innerWidth < 1024 && setOpen(false)}
                className={({ isActive }) => 
                  `${visibilityClass} items-center px-4 py-3 text-base rounded-xl transition-colors duration-300 ${
                    isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <link.icon className="w-7 h-7 mr-4" />
                <span>{link.name}</span>
                 {link.hotkey && (
                    <kbd className="hidden lg:inline ml-auto text-xs font-mono text-gray-400 bg-gray-200/80 px-1.5 py-0.5 rounded-md">
                        Alt + {link.hotkey}
                    </kbd>
                )}
              </NavLink>
            );
          })}
          
           {/* Quick Links */}
            <hr className="!my-3 border-gray-200/80"/>
            
            {SECONDARY_NAV_LINKS.find(s => s.heading === 'Books')?.links.map(link => (
                <NavLink
                    key={link.name}
                    to={link.path}
                    onClick={() => window.innerWidth < 1024 && setOpen(false)}
                    className={({ isActive }) => 
                        `flex items-center px-4 py-2.5 text-sm rounded-xl transition-colors duration-200 ${
                            isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900'
                        }`
                    }
                >
                    <span>{link.name}</span>
                </NavLink>
            ))}

            <hr className="!my-3 border-gray-200/80"/>

            {SECONDARY_NAV_LINKS.find(s => s.heading === 'Stock')?.links.map(link => (
                <NavLink
                    key={link.name}
                    to={link.path}
                    onClick={() => window.innerWidth < 1024 && setOpen(false)}
                    className={({ isActive }) => 
                        `flex items-center px-4 py-2.5 text-sm rounded-xl transition-colors duration-200 ${
                            isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900'
                        }`
                    }
                >
                    <span>{link.name}</span>
                </NavLink>
            ))}

            <hr className="!my-3 border-gray-200/80"/>

            <NavLink
              to="/settings"
              onClick={() => window.innerWidth < 1024 && setOpen(false)}
              className={({ isActive }) => 
                  `flex items-center px-4 py-2.5 text-sm rounded-xl transition-colors duration-200 ${
                    isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
            >
              <span>Settings</span>
            </NavLink>

        </nav>
        
        {/* Footer actions */}
        <div className="px-4 py-4 mt-auto">
            <div className="flex items-center justify-start text-xs text-gray-600 pt-4 gap-x-4 border-t">
                <button
                   onClick={onHelpClick}
                   className="flex-grow bg-white border border-gray-300/80 text-center px-3 py-2 rounded-full hover:bg-gray-100 font-semibold text-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4a4.006 4.006 0 011.522-3.163z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v3m0 9v-3m-4.018-5.018L7.982 7.982m8.036 8.036L16.018 16.018m3.982-5.036h-3M3.982 12h3m-3.018-5.018l2.036 2.036m10.018 10.018l2.036-2.036M12 21a9 9 0 110-18 9 9 0 010 18z" />
                   </svg>
                   Help
                </button>
                <NavLink 
                  to="/terms"
                  onClick={() => window.innerWidth < 1024 && setOpen(false)}
                  className="hover:underline flex-shrink-0"
                >
                  Terms
                </NavLink>
                <span className='text-gray-400'>-</span>
                <NavLink 
                  to="/privacy" 
                  onClick={() => window.innerWidth < 1024 && setOpen(false)} 
                  className="hover:underline flex-shrink-0"
                >
                  Privacy
                </NavLink>
            </div>
        </div>
    </div>
  );


  return (
    <>
      {/* Mobile Sidebar with Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-xs transition-opacity duration-500 lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      ></div>
      <aside
        className={`fixed inset-y-0 left-0 flex flex-col bg-white w-72 z-50 transition-transform duration-500 ease-soft-bounce lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 flex-col bg-white w-64 z-10">
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
