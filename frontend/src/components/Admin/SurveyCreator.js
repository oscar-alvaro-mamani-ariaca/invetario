import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit, Save } from 'lucide-react';

const SurveyCreator = ({ onSaveSurvey, initialSurvey = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([]);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  useEffect(() => {
    if (initialSurvey) {
      setTitle(initialSurvey.title);
      setDescription(initialSurvey.description);
      setQuestions(initialSurvey.questions || []);
    } else {
      setTitle('');
      setDescription('');
      setQuestions([]);
    }
  }, [initialSurvey]);

  const handleAddQuestion = () => {
    const newQuestion = {
      id: Date.now().toString(),
      text: '',
      type: 'text',
      options: []
    };
    setQuestions([...questions, newQuestion]);
    setEditingQuestionId(newQuestion.id);
  };

  const handleUpdateQuestion = (id, field, value) => {
    setQuestions(questions.map(q =>
      q.id === id ? { ...q, [field]: value } : q
    ));
  };

  const handleDeleteQuestion = (id) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleSave = () => {
    if (title && description && questions.length > 0 && questions.every(q => q.text.trim() !== '')) {
      onSaveSurvey({ title, description, questions });
      if (!initialSurvey) {
        setTitle('');
        setDescription('');
        setQuestions([]);
      }
    } else {
      alert('Por favor, completa todos los campos y añade al menos una pregunta.');
    }
  };

  return (
    <motion.div
      className="bg-white p-8 rounded-2xl shadow-xl space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-3xl font-bold text-center text-gray-800">
        {initialSurvey ? 'Editar Encuesta' : 'Crear Nueva Encuesta'}
      </h2>

      <div>
        <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="surveyTitle">
          Título de la Encuesta
        </label>
        <input
          type="text"
          id="surveyTitle"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder="Ej: Evaluación de Seguridad del Mercado Central"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="surveyDescription">
          Descripción
        </label>
        <textarea
          id="surveyDescription"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          rows="3"
          placeholder="Breve descripción de la encuesta..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>
      </div>

      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-gray-800">Preguntas</h3>
        <AnimatePresence>
          {questions.map((q) => (
            <motion.div
              key={q.id}
              className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {editingQuestionId === q.id ? (
                <>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Texto de la Pregunta</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                      value={q.text}
                      onChange={(e) => handleUpdateQuestion(q.id, 'text', e.target.value)}
                      placeholder="Ej: ¿Cómo percibe la presencia de serenazgo?"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Tipo de Pregunta</label>
                    <select
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                      value={q.type}
                      onChange={(e) => handleUpdateQuestion(q.id, 'type', e.target.value)}
                    >
                      <option value="text">Texto Abierto</option>
                      <option value="radio">Opción Múltiple (Radio)</option>
                    </select>
                  </div>
                  {q.type === 'radio' && (
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">Opciones (separadas por coma)</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                        value={q.options.join(', ')}
                        onChange={(e) => handleUpdateQuestion(q.id, 'options', e.target.value.split(',').map(opt => opt.trim()))}
                        placeholder="Ej: Muy buena, Buena, Regular, Mala, Muy mala"
                      />
                    </div>
                  )}
                  <div className="flex justify-end gap-2">
                    <motion.button
                      type="button"
                      onClick={() => setEditingQuestionId(null)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Save className="w-4 h-4" /> Guardar
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg flex items-center gap-2 hover:bg-red-600 transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4" /> Eliminar
                    </motion.button>
                  </div>
                </>
              ) : (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-800 font-medium">{q.text}</p>
                    <span className="text-sm text-gray-500">Tipo: {q.type === 'text' ? 'Texto Abierto' : 'Opción Múltiple'}</span>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      type="button"
                      onClick={() => setEditingQuestionId(q.id)}
                      className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Edit className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleAddQuestion}
          className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" /> Añadir Pregunta
        </motion.button>
      </div>

      <motion.button
        type="button"
        onClick={handleSave}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {initialSurvey ? 'Actualizar Encuesta' : 'Guardar Encuesta'}
      </motion.button>
    </motion.div>
  );
};

export default SurveyCreator;