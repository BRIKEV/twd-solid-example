import type { Component } from 'solid-js';
import { Router, Route } from '@solidjs/router';
import Layout from './components/Layout';
import HelloWorld from './pages/HelloWorld';
import Todos from './pages/Todos';
import ManageTodos from './pages/ManageTodos';
import NotFound from './pages/NotFound';

const App: Component = () => {
  return (
    <Router root={Layout}>
      <Route path="/" component={HelloWorld} />
      <Route path="/todos" component={Todos} />
      <Route path="/manage" component={ManageTodos} />
      <Route path="*" component={NotFound} />
    </Router>
  );
};

export default App;
