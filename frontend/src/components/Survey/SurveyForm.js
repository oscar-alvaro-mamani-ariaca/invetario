import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

const SurveyForm = ({ survey, onSubmit }) => {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (survey && survey.questions) {
      const initialAnswers = {};
      survey.questions.forEach(q => {
        initialAnswers[q.id] = '';
      });
      setAnswers(initialAnswers);
      setSubmitted(false);
    }
  }, [survey]);

  const handleChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(survey.id, answers);
    setSubmitted(true);
  };

  if (!survey) {
    return (
      <motion.div
        className="bg-white p-8 rounded-2xl shadow-xl text-center text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <p>No hay encuestas activas en este momento. ¡Vuelve pronto!</p>
      </motion.div>
    );
  }

  if (submitted) {
    return (
      <motion.div
        className="bg-white p-8 rounded-2xl shadow-xl text-center text-green-600"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
        <h2 className="text-2xl font-bold mb-2">¡Encuesta enviada con éxito!</h2>
        <p className="text-gray-600">Gracias por tu participación. Tu opinión es muy valiosa.</p>
      </motion.div>
    );
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="bg-white p-8 rounded-2xl shadow-xl space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-3xl font-bold text-center text-gray-800">{survey.title}</h2>
      <p className="text-gray-600 text-center mb-6">{survey.description}</p>

      {survey.questions.map((question) => (
        <div key={question.id} className="border-b border-gray-200 pb-6 last:border-b-0">
          <label className="block text-gray-800 text-lg font-semibold mb-3">
            {question.text}
          </label>
          {question.type === 'text' && (
            <textarea
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              rows="3"
              value={answers[question.id] || ''}
              onChange={(e) => handleChange(question.id, e.target.value)}
              required
            ></textarea>
          )}
          {question.type === 'radio' && (
            <div className="space-y-2">
              {question.options.map((option) => (
                <label key={option} className="flex items-center text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={() => handleChange(question.id, option)}
                    className="form-radio h-5 w-5 text-blue-600"
                    required
                  />
                  <span className="ml-3 text-base">{option}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ))}

      <motion.button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        Confirmar Envío
      </motion.button>
    </motion.form>
  );
};

export default SurveyForm;