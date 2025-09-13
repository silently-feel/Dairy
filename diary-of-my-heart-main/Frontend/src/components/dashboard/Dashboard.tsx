import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Heart,
  Calendar,
  Edit,
  Trash2,
  LogOut,
  Sparkles,
  Sun,
  Moon,
  Eye
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { NotePreview } from "@/components/notes/NotePreview";

interface Note {
  _id: string;
  title: string;
  content: string;
  coverImage: string;
  createdAt: string;
  media: any[];
}

interface DashboardProps {
  onCreateNote: () => void;
  onEditNote: (note: Note) => void;
  onLogout: () => void;
  user?: any;
}

export const Dashboard = ({
  onCreateNote,
  onEditNote,
  onLogout,
  user
}: DashboardProps) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });
  const [previewNote, setPreviewNote] = useState<Note | null>(null);

  const { toast } = useToast();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/notes", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setNotes(res.data);
      } catch (err) {
        toast({
          title: "Error fetching notes 💔",
          description:
            "Make sure you are logged in and your backend is running.",
          variant: "destructive"
        });
      }
    };

    fetchNotes();
  }, [toast, token]);

  const handleDeleteNote = async (noteId: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/notes/${noteId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setNotes(notes.filter((note) => note._id !== noteId));
      toast({
        title: "Memory deleted 💔",
        description: "The note has been removed from your diary."
      });
    } catch (err) {
      toast({
        title: "Failed to delete note ❌",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      localStorage.setItem("darkMode", String(!prev));
      return !prev;
    });
  };

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 text-gray-800 dark:text-white transition-colors">
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex justify-between items-center bg-white/80 dark:bg-gray-800 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-pink-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Heart className="w-10 h-10 text-pink-500 fill-pink-500" />
                <Sparkles className="w-5 h-5 text-purple-400 absolute -top-1 -right-1 animate-spin" />
              </div>
              <div>
                <h1
                  className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent"
                  style={{ fontFamily: "Dancing Script, cursive" }}
                >
                  Welcome back, {user?.username}!
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Your beautiful memories await 💕
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <img
                src={user?.avatar}
                alt="avatar"
                className="w-10 h-10 rounded-full border-2 border-pink-400"
              />
              <Button
                onClick={toggleDarkMode}
                variant="ghost"
                className="text-pink-500 hover:bg-pink-100 dark:hover:bg-gray-700"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </Button>
              <Button
                onClick={onCreateNote}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Memory
              </Button>
              <Button
                onClick={onLogout}
                variant="outline"
                className="border-pink-200 text-pink-600 hover:bg-pink-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mb-6">
          <input
            type="text"
            placeholder="Search memories by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-3 border border-pink-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-400 dark:bg-gray-800 dark:text-white dark:border-gray-700"
          />
        </div>

        <div className="max-w-6xl mx-auto">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-20 h-20 text-pink-300 mx-auto mb-4 opacity-50" />
              <h3 className="text-2xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                No memories found
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Try a different keyword or create a new one!
              </p>
              <Button
                onClick={onCreateNote}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Memory
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.map((note) => (
                <Card
                  key={note._id}
                  className="group hover:shadow-xl transform hover:-translate-y-2 bg-white/80 dark:bg-gray-800 border-pink-200 dark:border-gray-700 transition-all"
                >
                  <div className="relative">
                    <img
                      src={note.coverImage}
                      alt={note.title}
                      className="w-full max-h-72 object-contain bg-gray-100 rounded-t-xl"
                    />
                    <div className="absolute top-3 right-3 space-x-2 flex">
                      <Button
                        size="sm"
                        onClick={() => onEditNote(note)}
                        className="bg-white text-gray-700 dark:bg-gray-700 dark:text-white shadow-md"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleDeleteNote(note._id)}
                        variant="destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPreviewNote(note)}
                        className="bg-pink-200 hover:bg-pink-300 text-pink-800"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold text-gray-800 dark:text-white line-clamp-1">
                      {note.title || "Untitled Memory"}
                    </CardTitle>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(note.createdAt)}
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-3">
                      {note.content}
                    </p>
                    {note.media && note.media.length > 0 && (
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <Heart className="w-3 h-3 mr-1 text-pink-400" />
                        {note.media.length}{" "}
                        {note.media.length === 1
                          ? "attachment"
                          : "attachments"}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

     {/* Romantic Note Preview Overlay */}
{previewNote && (
  <NotePreview
    note={previewNote}
    onClose={() => setPreviewNote(null)}
    currentUser={user?.username} // ✍️ pass user name here
  />
)}

    </div>
  );
};
