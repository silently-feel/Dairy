import { useState } from "react";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface AuthPageProps {
  onLogin: (userData: any) => void;
}

export const AuthPage = ({ onLogin }: AuthPageProps) => {
  const { toast } = useToast();

  const [username, setUsername] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [avatarSeed, setAvatarSeed] = useState("lovely" + Date.now());
  const [themeColor, setThemeColor] = useState("pink");

  const handleAuth = async () => {
    try {
      const endpoint = isLogin ? "/login" : "/register";
      const payload = isLogin
        ? { usernameOrMobile: username || mobile, password }
        : { username, mobile, password };

      const res = await axios.post(
        `http://localhost:5000/api/auth${endpoint}`,
        payload
      );

      const token = res.data.token;
      localStorage.setItem("token", token);

      const userData = {
        username: res.data.username || username,
        avatar: `https://api.dicebear.com/8.x/lorelei/svg?seed=${avatarSeed}`,
        theme: themeColor,
      };

      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("themeColor", themeColor);
      onLogin(userData);
    } catch (err: any) {
      toast({
        title: "Authentication Failed",
        description: err.response?.data?.error || "Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-pink-100 to-purple-100">
      <div className="w-full max-w-md p-6 bg-white border border-pink-200 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-4">
          {isLogin ? "Login to Lovely Diary" : "Create Your Lovely Account"}
        </h2>

        <div className="space-y-4">
          {!isLogin && (
            <>
              <Input
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <Input
                placeholder="Mobile Number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </>
          )}

          {isLogin && (
            <Input
              placeholder="Username or Mobile"
              value={username || mobile}
              onChange={(e) => {
                setUsername(e.target.value);
                setMobile(e.target.value);
              }}
            />
          )}

          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {!isLogin && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700">Choose Avatar</label>
                <div className="flex items-center space-x-4 mt-2">
                  <img
                    src={`https://api.dicebear.com/8.x/lorelei/svg?seed=${avatarSeed}`}
                    alt="avatar"
                    className="w-16 h-16 rounded-full border"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAvatarSeed("lovely" + Date.now())}
                  >
                    Shuffle
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Theme Color</label>
                <select
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="w-full mt-1 p-2 border rounded-md"
                >
                  <option value="pink">Pink</option>
                  <option value="purple">Purple</option>
                  <option value="blue">Blue</option>
                  <option value="rose">Rose</option>
                </select>
              </div>
            </>
          )}

          <Button className="w-full bg-pink-500 text-white" onClick={handleAuth}>
            {isLogin ? "Login" : "Register"}
          </Button>

          <p className="text-center text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-pink-600 hover:underline"
            >
              {isLogin ? "Sign up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
