import { useNavigate } from "react-router-dom";
import CardTema from "../cardtema/CardTema"
import { useContext, useEffect, useState } from "react";
import type Tema from "../../../models/Tema";
import { AuthContext } from "../../../contexts/AuthContext";
import { buscar } from "../../../services/Service";
import axios from "axios";
import { SyncLoader } from "react-spinners";
import { ToastAlerta } from "../../../utils/ToastAlerta";

function ListaTemas() {

    // Redirecionar o usuário para uma outra rota
    const navigate = useNavigate();

    // Estado responsável por controlar o Loader
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // Estado responsável por armazenar todos os temas
    const [temas, setTemas] = useState<Tema[]>([]);

    // Consumo da Context
    const { usuario, handleLogout } = useContext(AuthContext);
    const token = usuario.token;

    // useEffect para monitorar o token
    useEffect(() => {
        if (token === "") {
            ToastAlerta("Você precisa estar logado!", "info");
            navigate("/");
        }
    }, [token]);

    // Buscar os temas quando o token estiver disponível
    useEffect(() => {
        if (token !== "") {
            buscarTemas();
        }
    }, [token]);

    // Função responsável por buscar todos os temas
    async function buscarTemas() {
        setIsLoading(true);
        try {
            await buscar(`/temas`, setTemas, {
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

    return (
        <>
            {isLoading && (
                <div className="flex justify-center w-full my-8">
                    <SyncLoader color="#312e81" size={32} />
                </div>
            )}
            <div className="flex justify-center w-full my-4">
                <div className="container flex flex-col">
                    {!isLoading && temas.length === 0 && (
                        <span className="text-3xl text-center my-8">
                            Nenhum Tema foi encontrado!
                        </span>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2
                        lg:grid-cols-3 gap-8">
                        {
                            temas.map((tema) => (
                                <CardTema
                                    key={tema.id}
                                    tema={tema}
                                />
                            ))
                        }
                    </div>
                </div>
            </div>
        </>
    )
}

export default ListaTemas;