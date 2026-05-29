import { useState, useEffect } from 'react';

/**
 * Hook to detect if the device is desktop or mobile
 * @returns {string} 'desktop' | 'mobile' | 'tablet'
 */
const useDeviceType = () => {
  const [deviceType, setDeviceType] = useState('desktop');

  useEffect(() => {
    const detectDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
      const isTablet = /ipad|android(?!.*mobi)/i.test(userAgent);
      const screenWidth = window.innerWidth;

      // Prioritize screen width for more accurate detection
      if (screenWidth < 768) {
        setDeviceType('mobile');
      } else if (screenWidth < 1024) {
        setDeviceType('tablet');
      } else {
        setDeviceType('desktop');
      }
    };

    detectDevice();
    window.addEventListener('resize', detectDevice);
    return () => window.removeEventListener('resize', detectDevice);
  }, []);

  return deviceType;
};

export default useDeviceType;
