import { useState, useEffect } from "react";
import { AuthPage } from "@/components/auth/AuthPage";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { CreateNote } from "@/components/notes/CreateNote";

const Index = () => {
  const [currentPage, setCurrentPage] = useState<'auth' | 'dashboard' | 'create'>('auth');
  const [user, setUser] = useState<any>(null);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [savedNotes, setSavedNotes] = useState<any[]>([]);

  // Load user and theme preferences from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const darkMode = localStorage.getItem("darkMode");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setCurrentPage('dashboard');
    }

    if (darkMode === null) {
      localStorage.setItem("darkMode", "false");
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    setCurrentPage('dashboard');
  };

  const handleCreateNote = () => {
    setEditingNote(null);
    setCurrentPage('create');
  };

  const handleEditNote = (note: any) => {
    setEditingNote(note);
    setCurrentPage('create');
  };

  const handleSaveNote = (noteData: any) => {
    if (editingNote) {
      // Update existing note
      setSavedNotes(prev => prev.map(note => 
        note.id === noteData.id ? noteData : note
      ));
    } else {
      // Add new note
      setSavedNotes(prev => [noteData, ...prev]);
    }
  };

  const handleDeleteNote = (noteId: number) => {
    setSavedNotes(prev => prev.filter(note => note.id !== noteId));
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
    setEditingNote(null);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentPage('auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors">
      {currentPage === 'auth' && (
        <AuthPage onLogin={handleLogin} />
      )}
      {currentPage === 'dashboard' && user && (
        <Dashboard 
          user={user}
          notes={savedNotes}
          onCreateNote={handleCreateNote}
          onEditNote={handleEditNote}
          onDeleteNote={handleDeleteNote}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'create' && (
        <CreateNote 
          user={user}
          editingNote={editingNote}
          onBack={handleBackToDashboard}
          onSaveNote={handleSaveNote}
        />
      )}
    </div>
  );
};

export default Index;
