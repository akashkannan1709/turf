import { Link, useNavigate } from "react-router-dom";
import ThemeSwitcher from "../common/ThemeSwitcher.jsx";
import { logout } from "../../redux/slices/authSlice.js";
import { useDispatch } from "react-redux";
import { clearAuthState } from "../../utils/authStorage";

export default function AuthNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    clearAuthState();
    dispatch(logout());
    navigate("/", { replace: true });
  };
  return (
    <>
      <div className="navbar app-glass-header fixed left-0 right-0 top-0 z-50 min-h-[4.5rem] px-4 md:px-6">
        <div className="navbar-start">
          {/* <div className="dropdown">
            <label tabIndex={0} className="btn btn-ghost lg:hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h8m-8 6h16"
                />
              </svg>
            </label>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
            > */}
              {/* <li>
                <Link to="/auth">Home</Link>
              </li> */}
              {/* <li>
                <Link to="/auth/turfs">Turfs</Link>
              </li> */}
              {/* <li>
                <Link to="/auth/booking-history">My Bookings</Link>
              </li> */}
              {/* <li>
                <NavLink
                  to="/auth/become-owner"
                  className={({ isActive }) => (isActive ? "text-accent" : "")}
                >
                  Become an Owner
                </NavLink>
              </li> */}
            {/* </ul>
          </div> */}
          <Link to="/auth" className="btn btn-ghost normal-case flex items-center gap-2 h-auto px-1 text-[1.45rem] font-extrabold tracking-[0.01em] text-base-content hover:bg-white/20">
            <img
              src="/logo.png?v=2"
              alt="Arena"
              className="h-14 w-14 object-contain"
              loading="eager"
              decoding="async"
            />
            Arena
          </Link>
        </div>
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1">
            <li>
              <Link to="/auth" className="text-base font-semibold text-base-content/80 hover:bg-white/20">Home</Link>
            </li>
            {/* <li>
              <Link to="/auth/turfs">Turfs</Link>
            </li> */}
            <li>
              <Link to="/auth/booking-history" className="text-base font-semibold text-base-content/80 hover:bg-white/20">My Bookings</Link>
            </li>
            <li>
              <Link to="/auth/profile" className="text-base font-semibold text-base-content/80 hover:bg-white/20">Profile</Link>
            </li>
          </ul>
        </div>
        <div className="navbar-end gap-2">
          <ThemeSwitcher />
          <button className="btn btn-sm border-none bg-primary text-white hover:bg-primary-focus" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
