import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { useNavigate } from 'react-router-dom';
import SurveyForm from '../components/Survey/SurveyForm';
import SurveyCreator from '../components/Admin/SurveyCreator';
import SurveyList from '../components/Admin/SurveyList';
import ResultsViewer from '../components/Admin/ResultsViewer';
import { LogOut, List, PlusCircle } from 'lucide-react';

const DashboardPage = () => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSurvey, setActiveSurvey] = useState(null);
  const [adminSurveys, setAdminSurveys] = useState([]);
  const [currentAdminView, setCurrentAdminView] = useState('list');
  const [editingSurvey, setEditingSurvey] = useState(null);
  const [selectedSurveyResults, setSelectedSurveyResults] = useState(null);
  const [surveyResponses, setSurveyResponses] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUserRole(userDocSnap.data().role);
        } else {
          console.error("User data not found in Firestore!");
          setUserRole('comerciante');
        }
        setLoading(false);
      } else {
        setUser(null);
        setUserRole(null);
        setLoading(false);
        navigate('/auth');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (userRole === 'comerciante') {
      fetchActiveSurvey();
    } else if (userRole === 'administrador') {
      fetchAdminSurveys();
    }
  }, [userRole]);

  const fetchActiveSurvey = async () => {
    try {
      const q = query(collection(db, "surveys"), where("status", "==", "active"));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        setActiveSurvey({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
      } else {
        setActiveSurvey(null);
      }
    } catch (error) {
      console.error("Error fetching active survey:", error);
    }
  };

  const fetchAdminSurveys = async () => {
    try {
      const q = query(collection(db, "surveys"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const surveysData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdminSurveys(surveysData);
    } catch (error) {
      console.error("Error fetching admin surveys:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/auth');
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleSurveySubmit = async (surveyId, answers) => {
    try {
      await addDoc(collection(db, "responses"), {
        surveyId,
        userId: user.uid,
        answers,
        timestamp: new Date(),
        userRole: userRole
      });
      alert('¡Encuesta enviada con éxito!');
      setActiveSurvey(null);
      fetchActiveSurvey();
    } catch (error) {
      console.error("Error submitting survey:", error);
      alert('Hubo un error al enviar la encuesta.');
    }
  };

  const handleSaveSurvey = async (surveyData) => {
    try {
      if (editingSurvey) {
        await updateDoc(doc(db, "surveys", editingSurvey.id), {
          ...surveyData,
          updatedAt: new Date()
        });
        alert('Encuesta actualizada con éxito!');
      } else {
        await addDoc(collection(db, "surveys"), {
          ...surveyData,
          status: 'inactive',
          createdAt: new Date(),
          createdBy: user.uid
        });
        alert('Encuesta creada con éxito!');
      }
      setCurrentAdminView('list');
      setEditingSurvey(null);
      fetchAdminSurveys();
    } catch (error) {
      console.error("Error saving survey:", error);
      alert('Hubo un error al guardar la encuesta.');
    }
  };

  const handleDeleteSurvey = async (surveyId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta encuesta?')) {
      try {
        await deleteDoc(doc(db, "surveys", surveyId));
        alert('Encuesta eliminada con éxito!');
        fetchAdminSurveys();
      } catch (error) {
        console.error("Error deleting survey:", error);
        alert('Hubo un error al eliminar la encuesta.');
      }
    }
  };

  const handleToggleSurveyStatus = async (surveyId, newStatus) => {
    try {
      await updateDoc(doc(db, "surveys", surveyId), {
        status: newStatus,
        updatedAt: new Date()
      });
      alert(`Encuesta ${newStatus === 'active' ? 'activada' : 'desactivada'} con éxito!`);
      fetchAdminSurveys();
    } catch (error) {
      console.error("Error toggling survey status:", error);
      alert('Hubo un error al cambiar el estado de la encuesta.');
    }
  };

  const handleViewResults = async (surveyId) => {
    try {
      const q = query(collection(db, "responses"), where("surveyId", "==", surveyId));
      const querySnapshot = await getDocs(q);
      const responsesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const surveyDoc = await getDoc(doc(db, "surveys", surveyId));
      if (surveyDoc.exists()) {
        setSelectedSurveyResults({ id: surveyDoc.id, ...surveyDoc.data() });
        setSurveyResponses(responsesData);
        setCurrentAdminView('results');
      } else {
        alert('Encuesta no encontrada.');
      }
    } catch (error) {
      console.error("Error fetching survey results:", error);
      alert('Hubo un error al cargar los resultados.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-xl text-gray-700">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <header className="flex justify-between items-center py-6 px-8 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg mb-8">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
          MercadoSeguro
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-700 font-medium">
            Hola, {user?.email} ({userRole})
          </span>
          <motion.button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <LogOut className="w-5 h-5" /> Salir
          </motion.button>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl">
        {userRole === 'comerciante' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Encuesta Activa</h2>
            <SurveyForm survey={activeSurvey} onSubmit={handleSurveySubmit} />
          </motion.div>
        )}

        {userRole === 'administrador' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <nav className="flex justify-center gap-4 mb-8">
              <motion.button
                onClick={() => { setCurrentAdminView('list'); setEditingSurvey(null); }}
                className={`px-6 py-3 rounded-xl font-semibold text-lg flex items-center gap-2 transition-all duration-300 ${
                  currentAdminView === 'list' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <List className="w-5 h-5" /> Ver Encuestas
              </motion.button>
              <motion.button
                onClick={() => { setCurrentAdminView('create'); setEditingSurvey(null); }}
                className={`px-6 py-3 rounded-xl font-semibold text-lg flex items-center gap-2 transition-all duration-300 ${
                  currentAdminView === 'create' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <PlusCircle className="w-5 h-5" /> Crear Encuesta
              </motion.button>
            </nav>

            {currentAdminView === 'list' && (
              <SurveyList
                surveys={adminSurveys}
                onEdit={(survey) => { setEditingSurvey(survey); setCurrentAdminView('edit'); }}
                onDelete={handleDeleteSurvey}
                onToggleStatus={handleToggleSurveyStatus}
                onViewResults={handleViewResults}
              />
            )}
            {currentAdminView === 'create' && (
              <SurveyCreator onSaveSurvey={handleSaveSurvey} />
            )}
            {currentAdminView === 'edit' && editingSurvey && (
              <SurveyCreator onSaveSurvey={handleSaveSurvey} initialSurvey={editingSurvey} />
            )}
            {currentAdminView === 'results' && selectedSurveyResults && (
              <ResultsViewer
                survey={selectedSurveyResults}
                responses={surveyResponses}
                onBack={() => setCurrentAdminView('list')}
              />
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;