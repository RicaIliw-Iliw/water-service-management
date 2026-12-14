import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import { NotFound } from "./components/Feedback.jsx";
import ConcernList from "./pages/ConcernList.jsx";
import ConcernDetail from "./pages/ConcernDetail.jsx";
import ConcernFormPage from "./pages/ConcernFormPage.jsx";
import { useActor } from "./actor.jsx";
export default function App() {
  const { actor } = useActor();
  return (
    <>
      <Header />
     <main id="main" className="container" key={actor.role + actor.id}>
        <Routes>
          <Route path="/" element={<ConcernList />} />
          <Route path="/concerns/new" element={<ConcernFormPage />} />
          <Route path="/concerns/:id" element={<ConcernDetail />} />
          <Route path="/concerns/:id/edit" element={<ConcernFormPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
