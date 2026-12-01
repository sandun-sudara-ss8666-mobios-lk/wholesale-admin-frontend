import { Suspense } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoadingScreen from './pages/LoadingScreen/LoadingScreen';
import Sections from './routes/sections';
import ScrollToTop from './routes/components/ScrollToTop';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={<LoadingScreen />}>
        <Sections />
      </Suspense>
      <ToastContainer position="bottom-right" stacked />
    </Router>
  );
}

export default App;


