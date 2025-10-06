import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "@/utils/ggAPI";
import {
  Settings,
  Activity,
  XCircle,
  LogIn,
  User,
  Lock,
  Eye,
  EyeClosed,
} from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const user = await loginUser({ username, password });

      if (user && user.role) {
        switch (user.role) {
          case "ADMIN":
            navigate("/admin/dashboard");
            break;
          case "CEO":
            navigate("/ceo/dashboard");
            break;
          case "GUDANG":
            navigate("/purchasing/dashboard");
            break;
          case "CS":
            navigate("/cs/antrian");
            break;
          case "FINANCE":
            navigate("/finance/index");
            break;
          default:
            setError("Invalid role");
        }
      } else {
        setError("Role not found");
      }
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-700 to-orange-800 relative">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-10">
        <svg
          className="absolute left-0 top-0 h-full w-1/3"
          viewBox="0 0 100 800"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10,10 L10,790 M30,10 L30,790 M50,10 L50,790 M70,10 L70,790 M90,10 L90,790"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 20"
          />
        </svg>
        <svg
          className="absolute right-0 top-0 h-full w-1/3"
          viewBox="0 0 100 800"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10,10 L10,790 M30,10 L30,790 M50,10 L50,790 M70,10 L70,790 M90,10 L90,790"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 20"
          />
        </svg>
        <svg
          className="absolute left-1/4 top-20 w-1/2"
          viewBox="0 0 200 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,50 Q50,0 100,50 Q150,100 200,50"
            stroke="white"
            strokeWidth="4"
            fill="none"
          />
        </svg>
        <svg
          className="absolute left-1/4 bottom-20 w-1/2"
          viewBox="0 0 200 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,50 Q50,0 100,50 Q150,100 200,50"
            stroke="white"
            strokeWidth="4"
            fill="none"
          />
        </svg>
      </div>

      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center z-20">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-orange-500 rounded-full animate-spin"></div>
        </div>
      )}

      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen p-4 z-10 relative">
        {/* Header */}
        <div className="relative mb-8 w-full max-w-md">
          <div className="absolute -top-6 -left-2 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center z-10 shadow-lg">
            <Settings
              size={28}
              className="text-black animate-spin-slow"
              style={{ animationDuration: "15s" }}
            />
          </div>

          <h1 className="text-3xl tablet:text-4xl font-bold text-center text-white mb-2 tracking-widest flex items-center justify-center gap-3 bg-black bg-opacity-30 py-6 rounded-lg shadow-lg border-b-4 border-yellow-500">
            GG SUSPENSION{" "}
          </h1>

          {/* Decorative suspension line */}
          <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
            <svg
              width="200"
              height="6"
              viewBox="0 0 200 6"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0,3 C20,0 40,6 60,3 C80,0 100,6 120,3 C140,0 160,6 180,3 C190,1 200,3 200,3"
                stroke="black"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </div>
        </div>

        {error && (
          <div className="bg-red-900 border-l-4 border-red-400 text-white px-6 py-4 rounded-lg shadow-lg mb-6 flex items-start w-full max-w-md">
            <XCircle className="mr-3 flex-shrink-0 text-red-400" />
            <p>{error}</p>
          </div>
        )}

        <div className="bg-black bg-opacity-80 rounded-lg shadow-xl p-6 border-l-4 border-yellow-500 relative overflow-hidden w-full max-w-md">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <svg
              className="w-full h-full"
              viewBox="0 0 100 100"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0,50 C25,30 75,70 100,50 M0,30 C25,10 75,50 100,30 M0,70 C25,50 75,90 100,70"
                stroke="white"
                strokeWidth="1"
                fill="none"
              />
            </svg>
          </div>

          {/* Login header */}
          <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-lg p-3 shadow-lg">
            <div className="bg-black rounded-full p-2">
              <User className="text-yellow-500" size={20} />
            </div>
            <h2 className="text-xl tablet:text-2xl font-bold text-black">
              System Login
            </h2>
            <div className="bg-black rounded-full p-2">
              <Activity className="text-orange-500" size={20} />
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6 text-white">
            <div>
              <label className="flex items-center gap-2 mb-2 font-medium">
                <User className="text-yellow-500" />
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                required
                className="w-full px-4 py-3 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 mb-2 font-medium">
                <Lock className="text-yellow-500" />
                Password
              </label>
              <span className="relative">
                <input
                  type={`${showPassword ? "text" : "password"}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  className="w-full px-4 py-3 bg-slate-800 backdrop-blur-sm rounded-lg border border-orange-500/20 placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all"
                />
                {showPassword ? (
                  <EyeClosed
                    className="text-xl text-yellow-600 absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  />
                ) : (
                  <Eye
                    className="text-xl text-yellow-600 absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  />
                )}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-lg transition-all duration-300 uppercase tracking-wider cursor-pointer hover:from-yellow-600 hover:to-orange-600 shadow-lg text-lg flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              <LogIn size={20} />
              {isLoading ? "MASUK..." : "MASUK SISTEM"}
            </button>
          </form>
        </div>

        {/* Decorative footer */}
        <div className="h-3 bg-black mt-6 flex rounded-full overflow-hidden w-full max-w-md">
          <div className="w-1/5 h-full bg-orange-500"></div>
          <div className="w-1/5 h-full bg-yellow-500"></div>
          <div className="w-1/5 h-full bg-orange-500"></div>
          <div className="w-1/5 h-full bg-yellow-500"></div>
          <div className="w-1/5 h-full bg-orange-500"></div>
        </div>
      </div>
    </div>
  );
}
