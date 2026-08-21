import { BrowserRouter, Route, Routes } from "react-router-dom";
import Footer from "./components/footer/Footer";
import Navbar from "./components/navbar/Navbar";
import Home from "./assets/pages/home/Home";
import Cadastro from "./assets/pages/cadastro/Cadastro";
import Login from "./assets/pages/login/Login";
import { AuthProvider } from "./contexts/AuthContext";
import ListaTemas from "./components/tema/listatemas/ListaTemas";
import FormTema from "./components/tema/formtema/FormTema";

function App() {
  return (
    <>
      <AuthProvider>
        <BrowserRouter>
        <Navbar />
        <div>
        <Routes>
          <Route path='/home' element={<Home />} />
          <Route path='/cadastro' element={<Cadastro />} />
          <Route path='/' element={<Login />} />
          <Route path="/temas" element={<ListaTemas />} />
          <Route path="/cadastrartema" element={<FormTema />} />
          <Route path="/editartema/:id" element={<FormTema />} />
          {/* <Route path="/deletartema/:id" element={<DeletarTema />} /> */}
        </Routes>
        </div>
        <Footer />
      </BrowserRouter>
      </AuthProvider>
    </>
  );
}
 
export default App
