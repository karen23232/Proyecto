// Configuración centralizada de API con seguridad

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

interface RequestOptions extends RequestInit {
    requiresAuth?: boolean;
}

class ApiService {
    private baseURL: string;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    // Obtener token del localStorage
    private getToken(): string | null {
        return localStorage.getItem("authToken");
    }

    // Guardar token
    public saveToken(token: string): void {
        localStorage.setItem("authToken", token);
    }

    // Remover token
    public removeToken(): void {
        localStorage.removeItem("authToken");
    }

    // Verificar si está autenticado
    public isAuthenticated(): boolean {
        return !!this.getToken();
    }

    // Petición genérica con manejo de errores
    private async request<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const { requiresAuth = false, ...fetchOptions } = options;

        const headers: HeadersInit = {
            "Content-Type": "application/json",
            ...fetchOptions.headers,
        };

        // Añadir token si es requerido
        if (requiresAuth) {
            const token = this.getToken();
            if (!token) {
                throw new Error("No autenticado");
            }
            headers["Authorization"] = `Bearer ${token}`;
        }

        const config: RequestInit = {
            ...fetchOptions,
            headers,
        };

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, config);

            // Manejar respuestas no exitosas
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));

                // Si es 401, remover token y redirigir
                if (response.status === 401) {
                    this.removeToken();
                    window.location.href = "/login";
                }

                throw new Error(
                    errorData.error ||
                        errorData.message ||
                        `Error HTTP: ${response.status}`
                );
            }

            return await response.json();
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error("Error de red desconocido");
        }
    }

    // Métodos HTTP
    public async get<T>(endpoint: string, requiresAuth = false): Promise<T> {
        return this.request<T>(endpoint, {
            method: "GET",
            requiresAuth,
        });
    }

    public async post<T>(
        endpoint: string,
        data: any,
        requiresAuth = false
    ): Promise<T> {
        return this.request<T>(endpoint, {
            method: "POST",
            body: JSON.stringify(data),
            requiresAuth,
        });
    }

    public async put<T>(
        endpoint: string,
        data: any,
        requiresAuth = false
    ): Promise<T> {
        return this.request<T>(endpoint, {
            method: "PUT",
            body: JSON.stringify(data),
            requiresAuth,
        });
    }

    public async delete<T>(endpoint: string, requiresAuth = false): Promise<T> {
        return this.request<T>(endpoint, {
            method: "DELETE",
            requiresAuth,
        });
    }
}

// Instancia singleton
const api = new ApiService(API_BASE_URL);

export default api;

// Tipos de respuesta
export interface AuthResponse {
    message: string;
    user: {
        id: number;
        nombre: string;
        email: string;
    };
    token: string;
}

export interface UserProfile {
    user: {
        id: number;
        nombre: string;
        email: string;
        created_at: string;
    };
}
