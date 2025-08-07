import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Download } from 'lucide-react';

const ResultsViewer = ({ survey, responses, onBack }) => {
  if (!survey || !responses) {
    return (
      <motion.div
        className="bg-white p-8 rounded-2xl shadow-xl text-center text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <p>Cargando resultados...</p>
      </motion.div>
    );
  }

  const analyzeResults = () => {
    const analysis = {};
    survey.questions.forEach(q => {
      analysis[q.id] = {
        text: q.text,
        type: q.type,
        counts: {},
        totalResponses: 0
      };
    });

    responses.forEach(res => {
      for (const qId in res.answers) {
        const answer = res.answers[qId];
        if (analysis[qId]) {
          analysis[qId].totalResponses++;
          if (analysis[qId].type === 'radio') {
            analysis[qId].counts[answer] = (analysis[qId].counts[answer] || 0) + 1;
          }
        }
      }
    });
    return analysis;
  };

  const analysis = analyzeResults();

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    const headers = ['Response ID', 'Timestamp'];
    survey.questions.forEach(q => headers.push(q.text));
    csvContent += headers.join(',') + "\n";

    responses.forEach(res => {
      const timestamp = res.timestamp?.toDate ? res.timestamp.toDate().toLocaleString() : new Date(res.timestamp.seconds * 1000).toLocaleString();
      const row = [res.id, timestamp];
      survey.questions.forEach(q => {
        const answer = res.answers[q.id] || '';
        row.push(`"${answer.replace(/"/g, '""')}"`);
      });
      csvContent += row.join(',') + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `resultados_encuesta_${survey.title.replace(/\s/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      className="bg-white p-8 rounded-2xl shadow-xl space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-6">
        <motion.button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
          whileHover={{ x: -5 }}
        >
          <ArrowLeft className="w-5 h-5" /> Volver a Encuestas
        </motion.button>
        <h2 className="text-3xl font-bold text-gray-800">Resultados: {survey.title}</h2>
        <motion.button
          onClick={exportToCSV}
          className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Download className="w-5 h-5" /> Exportar CSV
        </motion.button>
      </div>

      <p className="text-gray-600 text-center mb-8">Total de respuestas: {responses.length}</p>

      <div className="space-y-8">
        {survey.questions.map((q) => (
          <div key={q.id} className="border-b border-gray-200 pb-6 last:border-b-0">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">{q.text}</h3>
            {q.type === 'radio' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {q.options.map(option => (
                  <div key={option} className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <p className="text-gray-700 font-medium">{option}</p>
                    <p className="text-gray-500 text-sm">
                      Respuestas: {analysis[q.id]?.counts[option] || 0} (
                      {responses.length > 0 ? ((analysis[q.id]?.counts[option] || 0) / responses.length * 100).toFixed(1) : 0}%)
                    </p>
                  </div>
                ))}
              </div>
            )}
            {q.type === 'text' && (
              <div className="space-y-3 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg bg-gray-50">
                {responses.map((res, index) => (
                  res.answers[q.id] && (
                    <p key={index} className="text-gray-700 text-sm border-b border-gray-100 pb-2 last:border-b-0">
                      - "{res.answers[q.id]}"
                    </p>
                  )
                ))}
                {responses.length === 0 && <p className="text-gray-500 text-center">No hay respuestas de texto para esta pregunta.</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default ResultsViewer;