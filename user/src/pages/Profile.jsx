import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout, updateUser } from '../redux/slices/authSlice';
import axiosInstance from '../hooks/useAxiosInstance';
import { toast } from 'react-toastify';
import { 
  User, 
  Pencil, 
  Calendar, 
  Wallet, 
  ChevronRight, 
  CreditCard, 
  LogOut, 
  Home, 
  BookCheck, 
  Trophy,
  X
} from 'lucide-react';

const Profile = () => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [liveUser, setLiveUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', phone: '' });
  const [isUpdating, setIsUpdating] = useState(false);

  // Unwrap the user object in case your Redux state stores it as `user.user` (common after login payload)
  const reduxUser = user?.user || user;
  const currentUser = liveUser || reduxUser;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const fetchProfile = async () => {
    try {
      if (!token && !user?.token) return;
      
<<<<<<< HEAD
      const response = await axiosInstance.get('/api/user/getprofile');
=======
      const response = await axiosInstance.get('/api/user/auth/getprofile', {
        headers: { Authorization: `Bearer ${token || user?.token}` },
      });
>>>>>>> 43cccd59537baf64bd1edbfcdb434b75fb3f584f
      
      if (response.data.success) {
        const userData = response.data.userData;
        setLiveUser(userData);
        dispatch(updateUser(userData));
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error fetching live profile data:", error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchProfile();
    
    // Refresh profile when page comes back into focus
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchProfile();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  // Depend on the token so it fetches right after login
  }, [token, user?.token]);

  const handleOpenEditModal = () => {
    setEditFormData({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
    });
    setIsEditModalOpen(true);
  };

  const handleEditFormChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
<<<<<<< HEAD
      const response = await axiosInstance.post('/api/user/update-profile', editFormData);
=======
      const response = await axiosInstance.post('/api/user/auth/update-profile', editFormData, {
        headers: { Authorization: `Bearer ${token || user?.token}` },
      });
>>>>>>> 43cccd59537baf64bd1edbfcdb434b75fb3f584f
      
      if (response.data.success) {
        toast.success("Profile Updated");
        setIsEditModalOpen(false);
        await fetchProfile();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || error.message || "Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="bg-[#F8F9F8] min-h-screen pb-24 font-sans text-slate-900 mt-10">
      <div className="max-w-md mx-auto p-4 space-y-6">
        
        {/* Profile Header Card */}
        <div className="bg-white rounded-[40px] p-8 shadow-sm flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-2 border-green-500 flex items-center justify-center bg-gray-50">
              <User size={48} className="text-gray-400" />
            </div>
            <button 
              onClick={handleOpenEditModal} 
              className="absolute bottom-0 right-0 bg-[#14532D] p-1.5 rounded-full border-2 border-white text-white hover:bg-green-900 transition-colors"
            >
              <Pencil size={14} />
            </button>
          </div>
          
          <h1 className="mt-4 text-2xl font-bold tracking-tight">{currentUser?.name || 'User Name'}</h1>
          
          <div className="mt-3 space-y-1 w-full">
            {currentUser?.phone && (
              <p className="text-gray-600 text-sm font-medium">{currentUser.phone}</p>
            )}
            {currentUser?.email && (
              <p className="text-gray-600 text-sm font-medium">{currentUser.email}</p>
            )}
            {!currentUser?.phone && !currentUser?.email && (
              <p className="text-gray-400 text-sm font-medium">Phone / Email</p>
            )}
          </div>
          
          <span className="mt-4 bg-[#DCFCE7] text-[#22C55E] px-4 py-1 rounded-full text-xs font-bold tracking-widest">
            PLAYER
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Bookings Card */}
          <div className="bg-[#064E3B] text-white p-5 rounded-[32px] shadow-lg">
            <div className="flex justify-between items-start">
              <div className="bg-white/10 p-2 rounded-lg">
                <Calendar size={20} />
              </div>
              <span className="text-[10px] font-bold opacity-60 tracking-widest">ACTIVITY</span>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">{currentUser?.totalBookings || 0}</div>
              <div className="text-xs opacity-80 mt-1">Total Bookings</div>
            </div>
          </div>

          {/* Wallet Card */}
          <div className="bg-white p-5 rounded-[32px] shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div className="bg-green-50 p-2 rounded-lg text-green-700">
                <Wallet size={20} />
              </div>
              <span className="text-[10px] font-bold text-gray-400 tracking-widest">WALLET</span>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold text-slate-800">₹{currentUser?.wallet || 0}</div>
              <div className="text-xs text-gray-500 mt-1">Total Spent</div>
            </div>
          </div>
        </div>

        {/* Account Activities */}
        <div>
          <h3 className="text-[11px] font-bold text-gray-500 tracking-[0.2em] mb-4 ml-2">
            ACCOUNT ACTIVITIES
          </h3>
          <div className="space-y-3">
            {/* My Bookings */}
            <Link to="/auth/booking-history" className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="bg-gray-50 p-3 rounded-xl">
                  <Calendar className="text-green-800" size={24} />
                </div>
                <div>
                  <p className="font-bold text-sm">My Bookings</p>
                  <p className="text-[11px] text-gray-500">View and manage your upcoming pitches</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-300" />
            </Link>

            {/* Payments */}
            <Link to="/payments" className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="bg-gray-50 p-3 rounded-xl">
                  <CreditCard className="text-green-800" size={24} />
                </div>
                <div>
                  <p className="font-bold text-sm">Payments & Transactions</p>
                  <p className="text-[11px] text-gray-500">History, invoices and wallet top-ups</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-300" />
            </Link>
          </div>
        </div>

        {/* Logout Button */}
        <div className="flex justify-center pt-4">
          <button onClick={handleLogout} className="flex items-center gap-2 border border-red-100 text-red-500 px-8 py-3 rounded-full font-bold text-sm hover:bg-red-50 transition-colors">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Bottom Navigation */}
      {/* <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center max-w-md mx-auto">
        <Link to="/auth" className="flex flex-col items-center gap-1 text-gray-400 hover:text-green-600 transition-colors">
          <Home size={22} />
          <span className="text-[10px] font-bold">HOME</span>
        </Link>
        <Link to="/auth/booking-history" className="flex flex-col items-center gap-1 text-gray-400 hover:text-green-600 transition-colors">
          <BookCheck size={22} />
          <span className="text-[10px] font-bold">BOOKINGS</span>
        </Link>
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer hover:text-green-600 transition-colors">
          <Trophy size={22} />
          <span className="text-[10px] font-bold">TOURNAMENTS</span>
        </div>
      </div> */}

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Edit Profile</h2>
              <button 
                onClick={() => setIsEditModalOpen(false)} 
                className="p-2 text-gray-400 hover:text-gray-800 bg-gray-50 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">NAME</label>
                <input 
                  type="text" 
                  name="name" 
                  value={editFormData.name} 
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">EMAIL</label>
                <input 
                  type="email" 
                  name="email" 
                  value={editFormData.email} 
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">PHONE</label>
                <input 
                  type="tel" 
                  name="phone" 
                  value={editFormData.phone} 
                  onChange={handleEditFormChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={isUpdating}
                className="w-full bg-[#14532D] text-white font-bold py-4 rounded-xl mt-4 hover:bg-green-900 transition-colors disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
