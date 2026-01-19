import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CreateInvoice from './pages/CreateInvoice';
import InvoiceView from './pages/InvoiceView';
import PurchaseEntry from './pages/PurchaseEntry';
import AddProduct from './pages/AddProduct';
import ProductList from './pages/ProductList';
import PurchaseList from './pages/PurchaseList';
import PurchaseView from './pages/PurchaseView';
import CustomerList from './pages/CustomerList';
import AddCustomer from './pages/AddCustomer';
import CustomerView from './pages/CustomerView';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="create" element={<CreateInvoice />} />
          <Route path="purchase" element={<PurchaseEntry />} />
          <Route path="purchases" element={<PurchaseList />} />
          <Route path="purchases/:id" element={<PurchaseView />} />
          <Route path="customers" element={<CustomerList />} />
          <Route path="customers/add" element={<AddCustomer />} />
          <Route path="customers/:id" element={<CustomerView />} />
          <Route path="add-product" element={<AddProduct />} />
          <Route path="products" element={<ProductList />} />
          <Route path="invoice/:id" element={<InvoiceView />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
