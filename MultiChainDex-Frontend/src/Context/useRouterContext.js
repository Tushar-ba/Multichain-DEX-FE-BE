/* eslint-disable no-unused-vars */
import React, { useContext } from 'react';
import RouterContext from './RouterContext/RouterContext';

function useRouterContext() {
  return useContext(RouterContext);
}

export default useRouterContext;
