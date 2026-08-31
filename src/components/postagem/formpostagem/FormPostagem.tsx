import { useState, useContext, useEffect, type ChangeEvent, type SyntheticEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../../contexts/AuthContext";
import type Postagem from "../../../models/Postagem";
import type Tema from "../../../models/Tema";
import { buscar, atualizar, cadastrar } from "../../../services/Service";
import { ClipLoader } from "react-spinners";
import { ToastAlerta } from "../../../utils/ToastAlerta";

function FormPostagem() {

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [temas, setTemas] = useState<Tema[]>([])
  const [tema, setTema] = useState<Tema>({
    id: 0,
    descricao: '',
  })

  const [postagem, setPostagem] = useState<Postagem>({} as Postagem)
  const { id } = useParams<{ id: string }>()
  const { usuario, handleLogout } = useContext(AuthContext)
  const token = usuario.token

  // Buscar postagem pelo ID
  async function buscarPostagemPorId(id: string) {
    try {
      await buscar(`/postagens/${id}`, setPostagem, {
        headers: { Authorization: token }
      })
    } catch (error: any) {
      if (error.toString().includes("401")) {
        handleLogout()
      }
    }
  }

  // Buscar tema pelo ID
  async function buscarTemaPorId(id: string) {
    try {
      await buscar(`/temas/${id}`, setTema, {
        headers: { Authorization: token }
      })
    } catch (error: any) {
      if (error.toString().includes("401")) {
        handleLogout()
      }
    }
  }

  // Buscar todos os temas
  async function buscarTemas() {
    try {
      await buscar("/temas", setTemas, {
        headers: { Authorization: token }
      })
    } catch (error: any) {
      if (error.toString().includes("401")) {
        handleLogout()
      }
    }
  }

  // Verificar login
  useEffect(() => {
    if (token === '') {
      ToastAlerta("Você precisa estar logado", "info");
      navigate('/');
    }
  }, [token])

  // Buscar temas e postagem
  useEffect(() => {
    if (token !== '') {
      buscarTemas()
      if (id !== undefined) {
        buscarPostagemPorId(id)
      }
    }
  }, [id, token])

  // Quando a postagem for carregada na edição,
  // coloca o tema dela no estado tema
  useEffect(() => {
    if (
      id !== undefined &&
      postagem.tema &&
      postagem.tema.id
    ) {
      setTema(postagem.tema)
    }
  }, [postagem.tema])

  // Relacionar o tema selecionado à postagem
  useEffect(() => {
    if (tema.id !== 0) {
      setPostagem((postagemAtual) => ({
        ...postagemAtual,
        tema: tema,
      }))
    }
  }, [tema])

  // Atualizar campos da postagem
  function atualizarEstado(e: ChangeEvent<HTMLInputElement>) {
    setPostagem({
      ...postagem,
      [e.target.name]: e.target.value,
      tema: tema,
    });
  }

  function retornar() {
    navigate("/postagens");
  }

  // Cadastrar ou atualizar postagem
  async function gerarNovaPostagem(
    e: SyntheticEvent<HTMLFormElement>
  ) {
    e.preventDefault()
    setIsLoading(true)
    if (id !== undefined) {
      try {
        await atualizar("/postagens", postagem, setPostagem, {
          headers: {
            Authorization: token,
          },
        });
        ToastAlerta("Postagem atualizada com sucesso" ,"sucesso")
      } catch (error: any) {
        if (error.toString().includes("401")) {
          handleLogout()
        } else {
          ToastAlerta("Erro ao atualizar a Postagem", "erro")
        }
        setIsLoading(false)
        return
      }
    } else {
      try {
        await cadastrar("/postagens", postagem, setPostagem, {
          headers: {
            Authorization: token,
          },
        })
        ToastAlerta("Postagem cadastrada com sucesso", "sucesso");
      } catch (error: any) {
        if (error.toString().includes('401')) {
          handleLogout()
        } else {
          ToastAlerta("Erro ao cadastrar a Postagem", "erro");
        }
        setIsLoading(false)
        return
      }
    }
    setIsLoading(false)
    retornar()
  }

  const carregandoTema = tema.id === 0;
  return (
    <div className="container flex flex-col mx-auto items-center">
      <h1 className="text-4xl text-center my-8">
        {id === undefined ? "Cadastrar" : "Editar"} Postagem
      </h1>
      <form
        className="flex flex-col w-1/2 gap-4"
        onSubmit={gerarNovaPostagem}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="titulo">
            Título da Postagem
          </label>
          <input
            type="text"
            placeholder="Titulo"
            name="titulo"
            required
            className="border-2 border-slate-700 rounded p-2"
            value={postagem.titulo || ""}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              atualizarEstado(e)
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="texto">
            Texto da Postagem
          </label>
          <input
            type="text"
            placeholder="Texto"
            name="texto"
            required
            className="border-2 border-slate-700 rounded p-2"
            value={postagem.texto || ""}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              atualizarEstado(e)
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <p>Tema da Postagem</p>
          <select
            name="tema"
            id="tema"
            value={tema.id || ""}
            className="border p-2 border-slate-800 rounded"
            onChange={(e) =>
              buscarTemaPorId(e.currentTarget.value)
            }
          >
            <option value="" disabled>
              Selecione um Tema
            </option>
            {temas.map((tema) => (
              <option
                key={tema.id}
                value={tema.id}
              >
                {tema.descricao}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded disabled:bg-slate-200 bg-indigo-400 hover:bg-indigo-800
                        text-white font-bold w-1/2 mx-auto py-2 flex justify-center"
          disabled={carregandoTema}
        >
          {
            isLoading ? (
              <ClipLoader
                color="#ffffff"
                size={24}
              />
            ) : (
              <span>
                {id === undefined
                  ? "Cadastrar"
                  : "Atualizar"} Postagem
              </span>
            )
          }
        </button>
      </form>
    </div>
  );
}

export default FormPostagem;