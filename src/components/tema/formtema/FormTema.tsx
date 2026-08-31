import { useContext, useEffect, useState, type ChangeEvent, type SyntheticEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../../contexts/AuthContext";
import type Tema from "../../../models/Tema";
import axios from "axios";
import { buscar, atualizar, cadastrar } from "../../../services/Service";
import { ClipLoader } from "react-spinners";
import { ToastAlerta } from "../../../utils/ToastAlerta";

function FormTema() {

    // Redirecionar o usuário para uma outra rota
    const navigate = useNavigate();

    // Estado responsável por controlar o Loader
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Estado responsável por armazenar os dados do tema
    const [tema, setTema] = useState<Tema>({} as Tema);

    // Consumo da Context para obter os dados do usuário autenticado
    const { usuario, handleLogout } = useContext(AuthContext);
    const token = usuario.token;

    // Acessar o parâmetro da rota
    const { id } = useParams<{ id: string }>();

    // Função responsável por buscar um tema pelo ID
    async function buscarTemaPorId() {
        setIsLoading(true);
        try {
            await buscar(`/temas/${id}`, setTema, {
                headers: { Authorization: token }
            })
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                ToastAlerta(`Erro ao consultar os temas: ${error.response.status}`, "erro");
                handleLogout();
            }
        } finally {
            setIsLoading(false);
        }
    }

    // useEffect para monitorar o id
    useEffect(() => {
        if (id !== undefined) {
            buscarTemaPorId();
        }
    }, [id]);

    // useEffect para monitorar o token
    useEffect(() => {
        if (token === "") {
            ToastAlerta("Você precisa estar logado!", "info");
            navigate("/");
        }
    }, [token]);

    // Função responsável por atualizar o estado tema
    function atualizarEstado(e: ChangeEvent<HTMLInputElement>) {
        setTema({
            ...tema,
            [e.target.name]: e.target.value,
        })
    }

    // Função responsável por enviar POST ou PUT
    async function gerarNovoTema(e: SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        if (id !== undefined) {
            try {
                await atualizar(`/temas`, tema, setTema, {
                    headers: { Authorization: token }
                });
                 ToastAlerta("Tema atualizado com sucesso!", "sucesso");
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    ToastAlerta(`Erro ao atualizar o tema: ${error.response?.status}`, "erro");
                    if (error.response?.status === 401) {
                        handleLogout();
                    }
                    setIsLoading(false);
                    return;
                }
            }
        } else {
            try {
                await cadastrar(`/temas`, tema, setTema, {
                    headers: { Authorization: token }
                });
                ToastAlerta("Tema cadastrado com sucesso!", "sucesso");
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    ToastAlerta(`Erro ao cadastrar o tema: ${error.response?.status}`, "erro");
                    if (error.response?.status === 401) {
                        handleLogout();
                    }
                    setIsLoading(false);
                    return;
                }
            }
        }
        setIsLoading(false);
        retornar();
    }

    function retornar() {
        navigate("/temas");
    }

    return (
        <div className="container flex flex-col items-center justify-center mx-auto">
            <h1 className="text-4xl text-center my-8">
                {id === undefined ? "Cadastrar" : "Editar"} Tema
            </h1>
            <form
                className="w-1/2 flex flex-col gap-4"
                onSubmit={gerarNovoTema}
            >
                <div className="flex flex-col gap-2">
                    <label htmlFor="descricao">
                        Descrição do Tema
                    </label>
                    <input
                        type="text"
                        placeholder="Descreva aqui seu tema"
                        name="descricao"
                        required
                        className="border-2 border-slate-700 rounded p-2"
                        value={tema.descricao || ""}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            atualizarEstado(e)
                        }
                    />
                </div>
                <button
                    className="rounded text-slate-100 bg-indigo-400
                        hover:bg-indigo-800 w-1/2 py-2 mx-auto flex justify-center"
                    type="submit"
                >
                    {
                        isLoading ? (
                            <ClipLoader
                                color="#ffffff"
                                size={24}
                            />
                        ) : (
                            <span>
                                {id === undefined ? "Cadastrar" : "Atualizar"} Tema
                            </span>
                        )
                    }
                </button>
            </form>
        </div>
    );
}

export default FormTema;