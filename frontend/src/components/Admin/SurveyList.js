import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2, Play, Pause, BarChart2 } from 'lucide-react';

const SurveyList = ({ surveys, onEdit, onDelete, onToggleStatus, onViewResults }) => {
  if (surveys.length === 0) {
    return (
      <motion.div
        className="bg-white p-8 rounded-2xl shadow-xl text-center text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <p>No hay encuestas creadas aún. ¡Es hora de ponerte a trabajar!</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="bg-white p-8 rounded-2xl shadow-xl space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-3xl font-bold text-center text-gray-800">Mis Encuestas</h2>
      <div className="space-y-4">
        <AnimatePresence>
          {surveys.map((survey) => (
            <motion.div
              key={survey.id}
              className="bg-gray-50 p-6 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800">{survey.title}</h3>
                <p className="text-gray-600 text-sm">{survey.description}</p>
                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  survey.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {survey.status === 'active' ? 'Activa' : 'Inactiva'}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap justify-end">
                <motion.button
                  onClick={() => onToggleStatus(survey.id, survey.status === 'active' ? 'inactive' : 'active')}
                  className={`p-2 rounded-full ${
                    survey.status === 'active' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                  } hover:opacity-80 transition-opacity`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title={survey.status === 'active' ? 'Desactivar' : 'Activar'}
                >
                  {survey.status === 'active' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </motion.button>
                <motion.button
                  onClick={() => onViewResults(survey.id)}
                  className="p-2 bg-blue-100 text-blue-600 rounded-full hover:opacity-80 transition-opacity"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="Ver Resultados"
                >
                  <BarChart2 className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={() => onEdit(survey)}
                  className="p-2 bg-yellow-100 text-yellow-600 rounded-full hover:opacity-80 transition-opacity"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="Editar"
                >
                  <Edit className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={() => onDelete(survey.id)}
                  className="p-2 bg-red-100 text-red-600 rounded-full hover:opacity-80 transition-opacity"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="Eliminar"
                >
                  <Trash2 className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default SurveyList;