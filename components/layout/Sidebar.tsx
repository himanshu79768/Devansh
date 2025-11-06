import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_LINKS } from '../../constants';

interface SidebarProps {
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setOpen }) => {
  return (
    <>
      <div
        className={`fixed inset-0 z-20 bg-black bg-opacity-30 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setOpen(false)}
      ></div>
      <aside
        className={`flex flex-col text-gray-800 bg-gray-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:w-64 w-64 fixed lg:relative h-full z-30 border-r border-gray-200`}
      >
        <div className="flex items-center justify-center h-20 flex-shrink-0 px-4">
          <h1 className="text-2xl font-bold tracking-wider text-gray-800">Gayatri Timbers</h1>
        </div>
        <nav className="flex-1 px-4 py-2 space-y-2">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => window.innerWidth < 1024 && setOpen(false)}
              className="group"
            >
              {({ isActive }) => (
                <span
                  className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-subtle'
                      : 'text-gray-600 hover:bg-gray-200/50 hover:text-gray-900'
                  }`}
                >
                  <link.icon isActive={isActive} className="w-5 h-5 mr-4" />
                  <span>{link.name}</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;