import React, { useState, useEffect, createContext, useContext } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  Zap, 
  ShieldCheck, 
  BadgePercent, 
  Leaf, 
  Lightbulb, 
  Droplets, 
  Users, 
  ParkingSquare, 
  Coffee, 
  Shirt, 
  Trophy,
  CheckCircle2,
  Menu,
  X,
  Play,
  Sun,
  Moon
} from 'lucide-react';

// --- Context ---
const ThemeContext = createContext(true);

// --- Design System Constants ---
const theme = {
  colors: {
    bgBase: '#0B0C10',
    bgSurface: '#121317',
    primary: '#2ae500',
    primaryHover: '#39ff14',
    textWhite: '#F8FAFC',
    textMuted: '#e3e2e8',
    glassBg: 'rgba(30, 41, 59, 0.6)',
    glassBorder: '#334155',
  }
};

// --- Reusable Components ---

const GlassCard = ({ children, className = '', hoverEffect = false }) => {
  const isDarkMode = useContext(ThemeContext);
  return (
    <div className={`
      backdrop-blur-xl border 
      rounded-2xl p-6
      ${isDarkMode ? 'bg-[#1E293B]/60 border-[#334155]' : 'bg-white/80 border-gray-200 shadow-xl'}
      ${hoverEffect ? `transition-colors duration-300 ${isDarkMode ? 'hover:border-[#2ae500]/50' : 'hover:border-[#2ae500]'}` : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const isDarkMode = useContext(ThemeContext);
  const baseStyle = "px-6 py-2.5 rounded-lg font-bold transition-all duration-300 flex items-center justify-center";
  const variants = {
    primary: "bg-[#2ae500] text-[#053900] hover:bg-[#39ff14] shadow-[0_0_15px_rgba(42,229,0,0.2)] hover:shadow-[0_0_20px_rgba(42,229,0,0.4)]",
    outline: `bg-transparent border ${isDarkMode ? 'border-[#334155] text-white hover:border-white/50' : 'border-gray-300 text-gray-800 hover:border-gray-500'}`,
    ghost: `bg-transparent ${isDarkMode ? 'text-white hover:text-[#2ae500]' : 'text-gray-800 hover:text-[#2ae500]'}`,
  };
  
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- Main Application ---

export default function DesktopHome() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const isLoggedIn = useSelector((state) => state.auth?.isLoggedIn);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <ThemeContext.Provider value={isDarkMode}>
      <div className={`min-h-screen font-sans overflow-x-hidden selection:bg-[#2ae500] selection:text-[#053900] transition-colors duration-500 ${isDarkMode ? 'bg-[#0B0C10] text-[#F8FAFC]' : 'bg-gray-50 text-gray-900'}`}>
        
        {/* Navigation */}
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? (isDarkMode ? 'bg-[#0B0C10]/80 backdrop-blur-md border-b border-[#334155]' : 'bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm') : 'bg-transparent'}`}>
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#2ae500] rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-[#053900] w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight">Arena</span>
            </div>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              <Link to={isLoggedIn ? "/auth" : "/"} className="text-[#2ae500] border-b-2 border-[#2ae500] pb-1">Home</Link>
              <Link to={isLoggedIn ? "/auth/about" : "/about"} className={`transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>About Us</Link>
              <a href="#" className={`transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>Pricing</a>
              <a href="#" className={`transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>Contact</a>
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)} 
                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white bg-[#1E293B] hover:bg-[#334155]' : 'text-gray-600 hover:text-black bg-gray-200 hover:bg-gray-300'}`}
                aria-label="Toggle Dark Mode"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              {isLoggedIn ? (
                <Link to="/auth/profile">
                  <Button variant="ghost" className="!px-4">Profile</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" className="!px-4">Log in</Button>
                  </Link>
                  <Link to="/signup">
                    <Button>Sign Up</Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-4">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)} 
                className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-gray-300 hover:text-white bg-[#1E293B]' : 'text-gray-600 hover:text-black bg-gray-200'}`}
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button className={isDarkMode ? "text-white" : "text-gray-900"} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className={`md:hidden absolute top-20 left-0 w-full border-b p-4 flex flex-col gap-4 ${isDarkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200 shadow-lg'}`}>
               <Link to={isLoggedIn ? "/auth" : "/"} className="text-[#2ae500] font-medium">Home</Link>
               <Link to={isLoggedIn ? "/auth/about" : "/about"} className={isDarkMode ? "text-gray-300" : "text-gray-600"}>About Us</Link>
               <a href="#" className={isDarkMode ? "text-gray-300" : "text-gray-600"}>Pricing</a>
               <a href="#" className={isDarkMode ? "text-gray-300" : "text-gray-600"}>Contact</a>
               <div className={`h-px my-2 ${isDarkMode ? 'bg-[#334155]' : 'bg-gray-200'}`}></div>
               {isLoggedIn ? (
                 <Link to="/auth/profile" className="w-full">
                   <Button variant="outline" className="w-full">Profile</Button>
                 </Link>
               ) : (
                 <>
                   <Link to="/login" className="w-full"><Button variant="outline" className="w-full">Log in</Button></Link>
                   <Link to="/signup" className="w-full"><Button className="w-full">Sign Up</Button></Link>
                 </>
               )}
            </div>
          )}
        </nav>

        {/* Hero Section */}
        <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 min-h-[90vh]">
          
          {/* Left Content */}
          <div className="flex-1 space-y-6 z-10">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold tracking-wider ${isDarkMode ? 'border-[#334155] bg-[#1E293B]/40 text-gray-300' : 'border-gray-300 bg-white/60 text-gray-700'}`}>
              <span className="w-2 h-2 rounded-full bg-[#2ae500] animate-pulse"></span>
              LIVE BOOKING WITH J4
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Experience Pamban's <br />
              <span className="text-[#2ae500]">Premier Turf</span>
            </h1>
            
            <p className={`text-lg max-w-lg leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              The ultimate sports destination in Pamban. Book your professional-grade match experience on our world-class synthetic surface today.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to={isLoggedIn ? "/auth/turfs" : "/turfs"}>
                <Button>Book Your Slot</Button>
              </Link>
              <Button variant="outline">More Details</Button>
            </div>
          </div>

          {/* Right Content (Mockup Graphic) */}
          <div className="flex-1 relative w-full max-w-md lg:max-w-none">
            {/* Decorative blur blob */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#2ae500]/10 blur-[100px] rounded-full pointer-events-none"></div>
            
            {/* Main Mockup Container */}
            <GlassCard className="relative p-2 aspect-[4/5] transform lg:rotate-3 lg:scale-105 border-[#2ae500]/20">
              {/* Insert your own hero app screenshot here */}
              <img 
                src="https://placehold.co/600x800/121317/334155?text=Your+Hero+Image+Here" 
                alt="Hero App Mockup" 
                className={`w-full h-full object-cover rounded-xl border ${isDarkMode ? 'border-[#334155]' : 'border-gray-200'}`}
              />

              {/* Floating Confirmation Badge */}
              <div className={`absolute -top-6 -right-6 backdrop-blur-md border p-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce shadow-black/50 ${isDarkMode ? 'bg-[#1E293B]/90 border-[#334155]' : 'bg-white/90 border-gray-200'}`}>
                <CheckCircle2 className="text-[#2ae500] w-6 h-6" />
                <div>
                  <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Booking Confirmed</div>
                  <div className="text-sm font-bold">Arena 1 (08 - 09 PM)</div>
                </div>
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Professional Athletes Choose J4</h2>
            <div className="w-12 h-1 bg-[#2ae500] mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard hoverEffect>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 border ${isDarkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-gray-100 border-gray-200'}`}>
                <Zap className="text-[#2ae500] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Elite Speed</h3>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Our high-performance engine ensures bookings are processed in under 3 seconds. No waiting, just playing.
              </p>
            </GlassCard>

            <GlassCard hoverEffect>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 border ${isDarkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-gray-100 border-gray-200'}`}>
                <ShieldCheck className="text-[#00D1FF] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Absolute Reliability</h3>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Guaranteed slots with verified stadium owners. We eliminate double-bookings so your game is always on.
              </p>
            </GlassCard>

            <GlassCard hoverEffect>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 border ${isDarkMode ? 'bg-[#1E293B] border-[#334155]' : 'bg-gray-100 border-gray-200'}`}>
                <BadgePercent className="text-[#2ae500] w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Best Pricing</h3>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Direct partnerships mean you get exclusive rates and seasonal discounts not available anywhere else.
              </p>
            </GlassCard>
          </div>
        </section>

        {/* Amenities Section */}
        <section className={`py-24 px-6 border-y ${isDarkMode ? 'bg-[#121317] border-[#334155]/50' : 'bg-white border-gray-200'}`}>
          <div className="max-w-7xl mx-auto">
            <div className="mb-12">
              <span className="text-[#2ae500] text-xs font-bold tracking-widest uppercase mb-2 block">Experience J4</span>
              <h2 className="text-4xl font-bold">Premium Amenities</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Leaf, title: 'Artificial Turf' },
                { icon: Lightbulb, title: 'Flood Light' },
                { icon: Droplets, title: 'Purified Water' },
                { icon: Users, title: 'Washroom' },
                { icon: ParkingSquare, title: 'Parking' },
                { icon: Coffee, title: 'Cafe' },
                { icon: Shirt, title: 'Changing Room' },
                { icon: Trophy, title: 'Sport Equipments' },
              ].map((item, i) => (
                <GlassCard key={i} className={`flex flex-col items-center justify-center text-center p-8 transition-colors ${isDarkMode ? 'hover:bg-[#1E293B]' : 'hover:bg-gray-50'}`}>
                  <item.icon className="text-[#2ae500] w-8 h-8 mb-4" />
                  <h4 className="font-bold text-sm mb-1">{item.title}</h4>
                  <span className="text-xs text-[#2ae500]">Available</span>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* How To Get Started */}
        <section className="py-24 px-6 max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">How To Get Started</h2>
          <p className={`mb-16 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>From zero to game-time in four simple steps</p>

          <div className="flex flex-col md:flex-row justify-between items-center relative max-w-4xl mx-auto">
            {/* Connecting Line (Desktop) */}
            <div className={`hidden md:block absolute top-6 left-[10%] right-[10%] h-0.5 -z-10 ${isDarkMode ? 'bg-[#334155]' : 'bg-gray-200'}`}></div>

            {[
              { step: 1, title: 'Search', desc: 'Check our live calendar for open slots.' },
              { step: 2, title: 'Select', desc: 'Pick the time that suits your squad.' },
              { step: 3, title: 'Book', desc: 'Securely pay and confirm instantly.' },
              { step: 4, title: 'Play', desc: 'Show up and dominate the field.', active: true },
            ].map((item, i) => (
              <div key={i} className={`flex flex-col items-center mb-8 md:mb-0 relative px-4 ${isDarkMode ? 'bg-[#0B0C10]' : 'bg-gray-50'}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-4 border-2 transition-all
                  ${item.active 
                    ? 'bg-[#2ae500] border-[#2ae500] text-[#053900] shadow-[0_0_15px_rgba(42,229,0,0.3)]' 
                    : isDarkMode 
                      ? 'bg-[#1E293B] border-[#334155] text-white' 
                      : 'bg-white border-gray-300 text-gray-800'
                  }
                `}>
                  {item.step}
                </div>
                <h4 className="font-bold mb-2">{item.title}</h4>
                <p className={`text-xs max-w-[150px] ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* App Promo Section */}
        <section className="py-12 px-6 max-w-7xl mx-auto">
          <div className={`relative rounded-[2.5rem] overflow-hidden border p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 ${isDarkMode ? 'bg-gradient-to-br from-[#1E293B] to-[#0B0C10] border-[#334155]' : 'bg-gradient-to-br from-white to-gray-100 border-gray-200 shadow-xl'}`}>
            
            {/* Subtle Background Glow */}
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#2ae500]/10 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="flex-1 relative z-10 max-w-xl">
              <h2 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
                Get the J4 Arena <br />
                App for the <span className="text-[#2ae500]">Best Experience</span>
              </h2>
              <p className={`mb-8 text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Download our app on the Play Store to manage your bookings, track your performance, and stay ahead of the game with real-time notifications.
              </p>
              
              <button className={`flex items-center gap-3 border px-6 py-3 rounded-xl transition-all ${isDarkMode ? 'bg-black hover:bg-gray-900 border-[#334155] text-white' : 'bg-gray-900 hover:bg-black border-transparent text-white shadow-lg'}`}>
                <Play className="w-6 h-6 fill-white" />
                <div className="text-left">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400">Get it on</div>
                  <div className="text-lg font-bold leading-none">Google Play</div>
                </div>
              </button>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end relative z-10 w-full max-w-sm">
              {/* Insert your own phone mockup image here */}
              <img 
                src="https://placehold.co/560x1160/F8FAFC/121317?text=Your+Phone+Mockup+Here" 
                alt="App Interface Mockup" 
                className={`w-[280px] h-[580px] object-cover rounded-[3rem] shadow-2xl border-8 ${isDarkMode ? 'border-[#121317]' : 'border-gray-900'}`}
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className={`border-t pt-16 pb-8 ${isDarkMode ? 'border-[#334155] bg-[#0B0C10]' : 'border-gray-200 bg-white'}`}>
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="text-[#2ae500] w-6 h-6" />
                <span className="font-bold text-xl">J4 Turf</span>
              </div>
              <p className={`text-sm mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                The elite platform for professional sports booking. Engineered for performance.
              </p>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer transition-colors ${isDarkMode ? 'bg-[#1E293B] border-[#334155] hover:border-[#2ae500]' : 'bg-gray-100 border-gray-200 hover:border-[#2ae500]'}`}>
                <span className="font-bold text-sm">X</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-wider">Quick Links</h4>
              <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Book the Pitch</a></li>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Become a Partner</a></li>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Membership Plan</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-wider">Support</h4>
              <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#2ae500] transition-colors">Terms of Service</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-wider">Newsletter</h4>
              <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Get the latest stadium openings in your inbox.</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className={`border rounded-lg px-4 py-2 w-full text-sm focus:outline-none focus:border-[#2ae500] ${isDarkMode ? 'bg-[#1E293B]/50 border-[#334155] text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                />
                <Button className="!px-4">Join</Button>
              </div>
            </div>

          </div>
          
          <div className={`text-center text-xs border-t pt-8 ${isDarkMode ? 'text-gray-500 border-[#334155]/50' : 'text-gray-400 border-gray-200'}`}>
            © 2024 J4 Turf. Engineered for Performance.
          </div>
        </footer>

      </div>
    </ThemeContext.Provider>
  );
}