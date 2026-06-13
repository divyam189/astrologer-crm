import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Sparkles, Gem, FileText, Lightbulb } from 'lucide-react';
import { aiAPI } from '../services';
import Button from '../components/Button';
import Input, { Select, Textarea } from '../components/Input';
import { CONSULTATION_TYPES, formatLabel } from '../utils/constants';

const AITools = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState('');
  const { register, handleSubmit } = useForm({
    defaultValues: { consultationType: 'GENERAL' },
  });

  const handleRemedies = async (data) => {
    setLoading('remedies');
    try {
      const res = await aiAPI.suggestRemedies(data);
      setResults((prev) => ({ ...prev, remedies: res.data.data }));
      toast.success('Remedies generated');
    } catch {
      toast.error('Failed to generate remedies');
    } finally {
      setLoading('');
    }
  };

  const handleFollowUp = async (data) => {
    setLoading('followup');
    try {
      const res = await aiAPI.generateFollowUp(data);
      setResults((prev) => ({ ...prev, followUp: res.data.data }));
      toast.success('Follow-up notes generated');
    } catch {
      toast.error('Failed to generate follow-up');
    } finally {
      setLoading('');
    }
  };

  const handleGemstones = async (data) => {
    setLoading('gemstones');
    try {
      const res = await aiAPI.suggestGemstones(data);
      setResults((prev) => ({ ...prev, gemstones: res.data.data }));
      toast.success('Gemstones suggested');
    } catch {
      toast.error('Failed to suggest gemstones');
    } finally {
      setLoading('');
    }
  };

  const tools = [
    {
      id: 'remedies',
      icon: Lightbulb,
      title: 'AI Suggested Remedies',
      description: 'Get Vedic remedy suggestions based on problems discussed',
      onSubmit: handleRemedies,
    },
    {
      id: 'followup',
      icon: FileText,
      title: 'AI Follow-up Notes',
      description: 'Generate structured follow-up consultation notes',
      onSubmit: handleFollowUp,
    },
    {
      id: 'gemstones',
      icon: Gem,
      title: 'AI Gemstone Recommendations',
      description: 'Get gemstone suggestions based on consultation type',
      onSubmit: handleGemstones,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-dark-50 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary-400" /> AI Tools
        </h2>
        <p className="text-dark-400 text-sm mt-1">
          Intelligent assistance for consultation summaries, remedies, and follow-ups
        </p>
      </div>

      <div className="card p-4 bg-primary-600/5 border-primary-600/20">
        <p className="text-sm text-dark-300">
          These AI tools use a dedicated service layer designed for future OpenAI API integration.
          Currently providing intelligent context-based suggestions for Vedic astrology consultations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <div key={tool.id} className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-600/10 flex items-center justify-center">
                <tool.icon className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-dark-100">{tool.title}</h3>
                <p className="text-xs text-dark-400">{tool.description}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(tool.onSubmit)} className="space-y-3">
              {tool.id === 'followup' && (
                <Input label="Client Name" {...register('clientName')} />
              )}
              <Select
                label="Consultation Type"
                options={CONSULTATION_TYPES.map((t) => ({ value: t, label: formatLabel(t) }))}
                {...register('consultationType')}
              />
              <Textarea
                label="Problems Discussed"
                placeholder="Describe the client's concerns..."
                {...register('problemsDiscussed')}
              />
              {tool.id === 'followup' && (
                <>
                  <Textarea label="Consultation Notes" {...register('consultationNotes')} />
                  <Textarea label="Remedies Suggested" {...register('remediesSuggested')} />
                  <Input label="Follow-up Date" type="date" {...register('followUpDate')} />
                </>
              )}
              <Button type="submit" loading={loading === tool.id} className="w-full" size="sm">
                <Sparkles className="w-4 h-4" /> Generate
              </Button>
            </form>
          </div>
        ))}
      </div>

      {(results.remedies || results.followUp || results.gemstones) && (
        <div className="card p-6 space-y-6">
          <h3 className="font-semibold text-dark-100">Generated Results</h3>

          {results.remedies && (
            <div>
              <h4 className="text-sm font-medium text-primary-400 mb-2">Suggested Remedies</h4>
              <ul className="list-disc list-inside text-dark-300 text-sm space-y-1">
                {results.remedies.remedies.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
              <p className="text-xs text-dark-400 mt-2">{results.remedies.reasoning}</p>
            </div>
          )}

          {results.followUp && (
            <div>
              <h4 className="text-sm font-medium text-primary-400 mb-2">Follow-up Notes</h4>
              <p className="text-dark-300 text-sm whitespace-pre-wrap">{results.followUp.notes}</p>
            </div>
          )}

          {results.gemstones && (
            <div>
              <h4 className="text-sm font-medium text-primary-400 mb-2">Gemstone Recommendations</h4>
              {results.gemstones.gemstones.map((g, i) => (
                <div key={i} className="text-sm text-dark-300 mb-1">
                  <span className="text-primary-400 font-medium">{g.gemstone}</span> — {g.reason}
                </div>
              ))}
              <p className="text-xs text-dark-400 mt-2">{results.gemstones.disclaimer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AITools;
