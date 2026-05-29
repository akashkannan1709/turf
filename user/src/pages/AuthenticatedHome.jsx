import useDeviceType from '../hooks/useDeviceType';
import Home from './Home';
import DesktopHome from './DesktopHome';

/**
 * Renders DesktopHome for desktop logins, Home for mobile logins
 */
const AuthenticatedHome = () => {
  const deviceType = useDeviceType();

  // Show DesktopHome only for desktop, Home for mobile and tablet
  return deviceType === 'desktop' ? <DesktopHome /> : <Home />;
};

export default AuthenticatedHome;
