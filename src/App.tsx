/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Companies from "./pages/Companies";
import CompanyProfile from "./pages/CompanyProfile";
import Lists from "./pages/Lists";
import SavedSearches from "./pages/SavedSearches";

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Companies />} />
          <Route path="/companies/:id" element={<CompanyProfile />} />
          <Route path="/lists" element={<Lists />} />
          <Route path="/saved" element={<SavedSearches />} />
        </Routes>
      </Layout>
    </Router>
  );
}
