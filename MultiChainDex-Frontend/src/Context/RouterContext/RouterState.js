/* eslint-disable no-unused-expressions */
import React, { useState } from 'react';
import { useEffect } from 'react';
import { useLocation } from 'react-router';
import RouterContext from './RouterContext';

const RouterState = ({ children }) => {
  const location = useLocation();
  const [route, setRoute] = useState({
    to: location.pathname + location.search,
    from: location.pathname + location.search,
  });

  useEffect(() => {
    setRoute(prev => ({ to: location.pathname + location.search, from: prev.to }));
  }, [location]);

  return <RouterContext.Provider value={route}>{children}</RouterContext.Provider>;
};
export default RouterState;
