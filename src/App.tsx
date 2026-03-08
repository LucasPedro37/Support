import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  AlertTriangle, 
  Bug, 
  ArrowRightLeft, 
  Wrench, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Send,
  Trash2,
  Loader2,
  Key,
  MapPin,
  ShieldAlert,
  Paperclip,
  FileImage,
  X,
  User,
  Lock,
  LogOut
} from 'lucide-react';

// Types
type TicketCategory = 
  | 'Falar com Administrador'
  | 'Denúncia'
  | 'Reportar Bug'
  | 'Mudança/Transferência Escolar'
  | 'Resolver Problema'
  | 'Alterar E-mail/Senha'
  | 'Outros';

interface Address {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
}

interface Ticket {
  id: string;
  name: string;
  email: string;
  category: TicketCategory;
  message: string;
  address?: Address;
  attachment?: { name: string; type: string };
  createdAt: string;
  status: 'Aberto' | 'Em Andamento' | 'Resolvido';
}

const CATEGORIES: { label: TicketCategory; icon: React.ReactNode }[] = [
  { label: 'Falar com Administrador', icon: <MessageSquare className="w-4 h-4" /> },
  { label: 'Denúncia', icon: <AlertTriangle className="w-4 h-4" /> },
  { label: 'Reportar Bug', icon: <Bug className="w-4 h-4" /> },
  { label: 'Mudança/Transferência Escolar', icon: <ArrowRightLeft className="w-4 h-4" /> },
  { label: 'Resolver Problema', icon: <Wrench className="w-4 h-4" /> },
  { label: 'Alterar E-mail/Senha', icon: <Key className="w-4 h-4" /> },
];

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<TicketCategory>('Falar com Administrador');
  const [message, setMessage] = useState('');
  
  // Address state
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [attachedFile, setAttachedFile] = useState<{name: string, type: string} | null>(null);

  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);

  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ra, setRa] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Load tickets from localStorage on mount
  useEffect(() => {
    // Check auth
    const authStatus = localStorage.getItem('salaDoFuturoAuth');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }

    // Simulate initial loading animation
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 1500);

    const savedTickets = localStorage.getItem('salaDoFuturoTickets');
    if (savedTickets) {
      try {
        setTickets(JSON.parse(savedTickets));
      } catch (e) {
        console.error('Failed to parse tickets from localStorage');
      }
    }
    checkSupportStatus();
    
    // Check status every minute
    const interval = setInterval(checkSupportStatus, 60000);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  // Save tickets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('salaDoFuturoTickets', JSON.stringify(tickets));
  }, [tickets]);

  const checkSupportStatus = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const hour = now.getHours();

    // Monday (1) to Friday (5), 6:00 to 18:00 (18:00 is not included, so 6 to 17)
    // Actually, "6h ate 18h" usually means 06:00 to 18:00.
    if (day >= 1 && day <= 5 && hour >= 6 && hour < 18) {
      setIsSupportOpen(true);
    } else {
      setIsSupportOpen(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);

    // Simulate network request
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const newTicket: Ticket = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      email,
      category,
      message,
      ...(category === 'Mudança/Transferência Escolar' && {
        address: { cep, street, number, complement, neighborhood, city }
      }),
      ...(attachedFile && { attachment: attachedFile }),
      createdAt: new Date().toISOString(),
      status: 'Aberto'
    };

    setTickets([newTicket, ...tickets]);
    
    // Reset form
    setName('');
    setEmail('');
    setCategory('Falar com Administrador');
    setMessage('');
    setCep('');
    setStreet('');
    setNumber('');
    setComplement('');
    setNeighborhood('');
    setCity('');
    setAttachedFile(null);
    
    // Show success message
    setSubmitSuccess(true);
    setIsSubmitting(false);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  const handleDeleteTicket = (id: string) => {
    setTickets(tickets.filter(t => t.id !== id));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    
    // Simulate network request for login
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (ra.trim() && password.trim()) {
      setIsAuthenticated(true);
      localStorage.setItem('salaDoFuturoAuth', 'true');
      localStorage.setItem('salaDoFuturoUser', ra);
    } else {
      setLoginError('Por favor, preencha o RA e a senha.');
    }
    setIsLoggingIn(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('salaDoFuturoAuth');
    localStorage.removeItem('salaDoFuturoUser');
    setRa('');
    setPassword('');
  };

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6"
        >
          <img 
            src="https://edusp-static.ip.tv/sala-do-futuro/logo_sala_do_futuro.png" 
            alt="Sala do Futuro Logo" 
            className="h-16 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="flex items-center gap-3 text-blue-600">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="font-medium">Carregando sistema...</span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
        >
          <div className="p-8 text-center bg-slate-50/50 border-b border-slate-100">
            <img 
              src="https://edusp-static.ip.tv/sala-do-futuro/logo_sala_do_futuro.png" 
              alt="Sala do Futuro Logo" 
              className="h-14 object-contain mx-auto mb-5"
              referrerPolicy="no-referrer"
            />
            <h2 className="text-xl font-bold text-slate-800">Acesso ao Suporte</h2>
            <p className="text-sm text-slate-500 mt-1">Faça login com seus dados da Sala do Futuro</p>
          </div>
          
          <form onSubmit={handleLogin} className="p-8 space-y-5">
            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-sm rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {loginError}
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">RA do Aluno</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={ra}
                  onChange={(e) => setRa(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Digite seu RA"
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Sua senha da Sala do Futuro"
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 mt-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar no Suporte'
              )}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-slate-50 font-sans text-slate-900"
    >
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <img 
              src="https://edusp-static.ip.tv/sala-do-futuro/logo_sala_do_futuro.png" 
              alt="Sala do Futuro Logo" 
              className="h-8 sm:h-12 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block h-8 w-px bg-slate-200 mx-2"></div>
            <h1 className="hidden sm:block text-xl font-semibold text-slate-800">
              Central de Suporte
            </h1>
          </div>
          
          {/* Status Badge & User Info */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border ${
              isSupportOpen 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {isSupportOpen ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Suporte Online</span>
                  <span className="sm:hidden">Online</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Suporte Offline</span>
                  <span className="sm:hidden">Offline</span>
                </>
              )}
            </div>
            
            <div className="hidden sm:block h-8 w-px bg-slate-200 mx-1"></div>
            
            <div className="flex items-center gap-1 sm:gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-xs text-slate-500 font-medium">Aluno logado</p>
                <p className="text-sm font-semibold text-slate-700">RA: {localStorage.getItem('salaDoFuturoUser')}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors flex items-center gap-1.5"
                title="Sair da conta"
              >
                <LogOut className="w-5 h-5" />
                <span className="sm:hidden text-sm font-medium">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Info Banner */}
        {!isSupportOpen && (
          <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-amber-800">
            <Clock className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <h3 className="font-medium text-amber-900">Horário de Atendimento</h3>
              <p className="text-sm mt-1">
                Nosso suporte funciona de <strong>Segunda a Sexta, das 06:00 às 18:00</strong>. 
                Você pode enviar sua mensagem agora, mas ela será respondida apenas no próximo horário útil.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Section */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-lg font-semibold text-slate-800">Abrir Novo Chamado</h2>
                <p className="text-sm text-slate-500 mt-1">Preencha os dados abaixo para falar com nossa equipe.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="name" className="text-sm font-medium text-slate-700">Nome Completo</label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Seu nome"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium text-slate-700">E-mail Institucional</label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="seu.email@escola.pr.gov.br"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="category" className="text-sm font-medium text-slate-700">Categoria do Atendimento</label>
                  <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2 sm:gap-3 mt-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => setCategory(cat.label)}
                        className={`flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border text-left transition-all duration-200 ${
                          category === cat.label 
                            ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500 shadow-md shadow-blue-100' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md hover:shadow-slate-200/50'
                        }`}
                      >
                        <div className={`shrink-0 ${category === cat.label ? 'text-blue-600' : 'text-slate-400'}`}>
                          {cat.icon}
                        </div>
                        <span className="text-xs sm:text-sm font-medium leading-tight">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <AnimatePresence>
                  {category === 'Alterar E-mail/Senha' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: '1.25rem' }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-semibold text-rose-900">Atenção!</h4>
                          <p className="text-sm text-rose-700 mt-1">
                            Os administradores são rigorosos em troca de e-mail ou senha. Seja sincero com eles e forneça o máximo de detalhes para comprovar sua identidade.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {category === 'Mudança/Transferência Escolar' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: '1.25rem' }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-4">
                        <h3 className="text-sm font-semibold text-indigo-800 flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4" />
                          Endereço para Transferência
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                          <div className="sm:col-span-4 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">CEP</label>
                            <input
                              type="text"
                              required={category === 'Mudança/Transferência Escolar'}
                              value={cep}
                              onChange={(e) => setCep(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="00000-000"
                            />
                          </div>
                          <div className="sm:col-span-8 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">Rua / Avenida</label>
                            <input
                              type="text"
                              required={category === 'Mudança/Transferência Escolar'}
                              value={street}
                              onChange={(e) => setStreet(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="Nome da rua"
                            />
                          </div>
                          <div className="sm:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">Número</label>
                            <input
                              type="text"
                              required={category === 'Mudança/Transferência Escolar'}
                              value={number}
                              onChange={(e) => setNumber(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="123"
                            />
                          </div>
                          <div className="sm:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">Complemento</label>
                            <input
                              type="text"
                              value={complement}
                              onChange={(e) => setComplement(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="Apto 45"
                            />
                          </div>
                          <div className="sm:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">Bairro</label>
                            <input
                              type="text"
                              required={category === 'Mudança/Transferência Escolar'}
                              value={neighborhood}
                              onChange={(e) => setNeighborhood(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="Centro"
                            />
                          </div>
                          <div className="sm:col-span-3 space-y-1.5">
                            <label className="text-xs font-medium text-indigo-900/70">Cidade</label>
                            <input
                              type="text"
                              required={category === 'Mudança/Transferência Escolar'}
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-sm"
                              placeholder="Sua Cidade"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label htmlFor="message" className="text-sm font-medium text-slate-700">Mensagem</label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Descreva detalhadamente o motivo do seu contato..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Anexos (Opcional)</label>
                  {attachedFile ? (
                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                          <FileImage className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium text-slate-700 truncate max-w-[200px] sm:max-w-[300px]">
                          {attachedFile.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachedFile(null)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center w-full">
                      <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Paperclip className="w-5 h-5 mb-2 text-slate-400" />
                          <p className="text-sm text-slate-500"><span className="font-semibold">Clique para anexar</span> ou arraste um print</p>
                        </div>
                        <input 
                          id="dropzone-file" 
                          type="file" 
                          className="hidden" 
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setAttachedFile({
                                name: e.target.files[0].name,
                                type: e.target.files[0].type
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
                  {submitSuccess ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-medium text-sm animate-in fade-in slide-in-from-bottom-2 w-full sm:w-auto justify-center sm:justify-start">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      Mensagem enviada com sucesso!
                    </div>
                  ) : (
                    <div className="hidden sm:block"></div>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-6 py-3 sm:py-2.5 rounded-lg font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 order-first sm:order-last"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Enviar Mensagem
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* History Section */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden flex flex-col h-[500px] lg:h-full lg:max-h-[800px]">
              <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">Seus Chamados</h2>
                  <p className="text-sm text-slate-500 mt-1">Histórico local de solicitações</p>
                </div>
                <div className="bg-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1 rounded-full">
                  {tickets.length}
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 bg-slate-50/30">
                {tickets.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
                      <MessageSquare className="w-8 h-8" />
                    </div>
                    <h3 className="text-slate-700 font-medium">Nenhum chamado aberto</h3>
                    <p className="text-slate-500 text-sm mt-1 max-w-[250px]">
                      Suas mensagens enviadas aparecerão aqui.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((ticket) => (
                      <div key={ticket.id} className="bg-white border border-slate-100 rounded-xl p-4 shadow-md shadow-slate-200/50 hover:shadow-lg hover:shadow-slate-200/60 hover:-translate-y-0.5 transition-all duration-300 group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            {ticket.category}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">
                            #{ticket.id.toUpperCase()}
                          </span>
                        </div>
                        
                        <p className="text-sm text-slate-700 line-clamp-2 mb-3">
                          {ticket.message}
                        </p>

                        {ticket.address && (
                          <div className="mb-3 p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-600">
                            <div className="flex items-center gap-1.5 font-medium text-slate-700 mb-1">
                              <MapPin className="w-3.5 h-3.5" />
                              Endereço de Transferência
                            </div>
                            <p>
                              {ticket.address.street}, {ticket.address.number}
                              {ticket.address.complement && ` - ${ticket.address.complement}`}
                            </p>
                            <p>{ticket.address.neighborhood} - {ticket.address.city} (CEP: {ticket.address.cep})</p>
                          </div>
                        )}
                        
                        {ticket.attachment && (
                          <div className="mb-3 flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs text-slate-600 w-fit">
                            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-medium truncate max-w-[200px]">{ticket.attachment.name}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                            <span className="text-xs font-medium text-slate-600">{ticket.status}</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-400">
                              {new Date(ticket.createdAt).toLocaleDateString('pt-BR', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            <button 
                              onClick={() => handleDeleteTicket(ticket.id)}
                              className="text-slate-400 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                              title="Excluir histórico local"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </motion.div>
  );
}
