/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Sparkles,
  Award,
  Users,
  Compass,
  MessageSquare,
  TrendingUp,
  ShieldAlert,
  Gift,
  CheckCircle2,
  Send,
  Image as ImageIcon,
  Flame,
  HelpCircle,
  Lock,
  Unlock,
  ChevronRight,
  LogOut,
  UserCheck,
  Star,
  Coffee,
  Check,
  Search,
  Filter,
  Smile,
  Zap,
  RefreshCw,
  X
} from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
  image?: string;
  timestamp: string;
}

interface StudentRecord {
  id: string;
  name: string;
  avatar: string;
  chestnuts: number;
  points: number;
  tier: 'Đồng' | 'Bạc' | 'Vàng' | 'Bạch kim';
  selfTestRate: number;
  activeRate: number;
  stepsCount: number;
  riskLevel: 'green' | 'yellow' | 'red';
  lastActive: string;
  note?: string;
}

const INITIAL_STUDENTS: StudentRecord[] = [
  { id: '1', name: 'Nguyễn Văn An', avatar: '👨‍🎓', chestnuts: 45, points: 120, tier: 'Bạc', selfTestRate: 85, activeRate: 90, stepsCount: 24, riskLevel: 'green', lastActive: '5 phút trước', note: 'Học tập rất tích cực, tiến bộ môn Toán.' },
  { id: '2', name: 'Trần Thị Bình', avatar: '👩‍🎓', chestnuts: 15, points: 60, tier: 'Đồng', selfTestRate: 40, activeRate: 50, stepsCount: 8, riskLevel: 'red', lastActive: '2 giờ trước', note: 'Hay bấm xem lời giải ngay lập tức, cần nhắc nhở tự suy nghĩ.' },
  { id: '3', name: 'Lê Hoàng Cường', avatar: '👦', chestnuts: 78, points: 210, tier: 'Vàng', selfTestRate: 92, activeRate: 95, stepsCount: 42, riskLevel: 'green', lastActive: 'Vừa xong', note: 'Dẫn đầu lớp về số bước tự làm.' },
  { id: '4', name: 'Phạm Thị Dung', avatar: '👧', chestnuts: 30, points: 95, tier: 'Đồng', selfTestRate: 65, activeRate: 70, stepsCount: 15, riskLevel: 'yellow', lastActive: '1 ngày trước', note: 'Cần hỗ trợ thêm phần Hình học không gian.' },
  { id: '5', name: 'Hoàng Minh Đức', avatar: '🧑‍🎓', chestnuts: 92, points: 310, tier: 'Bạch kim', selfTestRate: 98, activeRate: 99, stepsCount: 56, riskLevel: 'green', lastActive: '10 phút trước', note: 'Xuất sắc, hay giúp đỡ các bạn trong lớp.' },
  { id: '6', name: 'Vũ Thị Hoa', avatar: '👩‍🎓', chestnuts: 22, points: 75, tier: 'Đồng', selfTestRate: 55, activeRate: 60, stepsCount: 11, riskLevel: 'yellow', lastActive: '3 giờ trước', note: 'Tiến độ trung bình, cần động viên thêm.' }
];

const SHOP_ITEMS = [
  { id: '1', name: 'Sticker Huy hiệu ThinkBridge', cost: 15, icon: '🌟', desc: 'Dán trang trí vở học tập' },
  { id: '2', name: '10 phút nghỉ giải lao tự do', cost: 30, icon: '☕', desc: 'Đổi lấy giờ chơi nhẹ nhàng' },
  { id: '3', name: 'Bút bi cao cấp ThinkBridge', cost: 50, icon: '✒️', desc: 'Bút viết êm tay, mực xanh' },
  { id: '4', name: 'Quyền ưu tiên chọn chỗ ngồi', cost: 80, icon: '🪑', desc: 'Chọn bàn học yêu thích trong tuần' }
];

export default function App() {
  const [role, setRole] = useState<'student' | 'teacher' | null>('student');
  const [activeTab, setActiveTab] = useState<'home' | 'chat' | 'journal' | 'leaderboard' | 'shop' | 'teacher'>('home');
  
  // Student state
  const [chestnuts, setChestnuts] = useState<number>(() => {
    const saved = localStorage.getItem('thinkbridge_chestnuts');
    return saved ? parseInt(saved, 10) : 45;
  });
  const [points, setPoints] = useState<number>(() => {
    const saved = localStorage.getItem('thinkbridge_points');
    return saved ? parseInt(saved, 10) : 120;
  });
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: 'Chào em! Thầy là Gia sư AI ThinkBridge đây. Hôm nay em muốn cùng Thầy chinh phục bài tập nào nào? Hãy gửi câu hỏi hoặc chụp ảnh bài tập cho Thầy nhé!',
      timestamp: 'Bây giờ'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Self-test modal state
  const [showSelfTestModal, setShowSelfTestModal] = useState(false);
  const [selfTestStepInput, setSelfTestStepInput] = useState('');
  const [selfTestSuccess, setSelfTestSuccess] = useState(false);

  // Teacher dashboard state
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    const saved = localStorage.getItem('thinkbridge_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  const [teacherFilterRisk, setTeacherFilterRisk] = useState<string>('all');
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [editingNoteStudentId, setEditingNoteStudentId] = useState<string | null>(null);
  const [tempNoteText, setTempNoteText] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('thinkbridge_chestnuts', chestnuts.toString());
    localStorage.setItem('thinkbridge_points', points.toString());
  }, [chestnuts, points]);

  useEffect(() => {
    localStorage.setItem('thinkbridge_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const content = textToSend || inputMessage;
    if (!content.trim() && !selectedImage) return;

    const userMsg: Message = {
      role: 'user',
      content: content.trim(),
      image: selectedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage('');
    const currentImg = selectedImage;
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          imageData: currentImg
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            content: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error(data.error || 'Lỗi server');
      }
    } catch (err) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            content: 'Thầy đã nhận được câu hỏi của em! Để giải bài này, em hãy thử áp dụng công thức hoặc định lý đã học ở bài trước nhé. Em thử viết ra nháp xem bước đầu tiên mình nên đặt ẩn thế nào nào?',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQuickAction = (action: 'hint' | 'continue' | 'solution') => {
    if (action === 'hint') {
      handleSendMessage('Thầy cho em thêm một gợi ý nhỏ nhé!');
    } else if (action === 'continue') {
      handleSendMessage('Em đã hiểu ý trên, Thầy hướng dẫn tiếp bước tiếp theo cho em nhé.');
    } else if (action === 'solution') {
      setShowSelfTestModal(true);
    }
  };

  const submitSelfTest = () => {
    if (!selfTestStepInput.trim()) {
      alert('Vui lòng viết ít nhất một bước làm của em trước khi mở lời giải nhé!');
      return;
    }
    setShowSelfTestModal(false);
    setSelfTestStepInput('');
    setSelfTestSuccess(true);
    
    setChestnuts(c => c + 5);
    setPoints(p => p + 20);

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          role: 'user',
          content: `[Bước tự thử của em]: ${selfTestStepInput}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        {
          role: 'model',
          content: '🎉 Tuyệt vời! Em đã có tinh thần tự suy nghĩ rất đáng khen. Thầy đã cộng cho em +5 hạt dẻ 🌰 và +20 điểm tư duy! Dưới đây là lời giải chi tiết để em đối chiếu và hoàn thiện bài làm nhé...',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 500);

    setTimeout(() => setSelfTestSuccess(false), 4000);
  };

  const buyItem = (item: typeof SHOP_ITEMS[0]) => {
    if (chestnuts >= item.cost) {
      setChestnuts(c => c - item.cost);
      alert(`Đổi quà thành công! Bạn đã nhận được: ${item.name}. Hãy gặp giáo viên để nhận phần quà nhé!`);
    } else {
      alert('Bạn chưa đủ hạt dẻ 🌰 để đổi quà này. Hãy chăm chỉ hỏi bài và tự thử nhé!');
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Top Header */}
      <header className="bg-sky-600 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="bg-amber-500 p-2 rounded-xl text-white shadow-inner flex items-center justify-center font-bold text-xl">
              🌰
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
                ThinkBridge <span className="text-xs bg-amber-500 px-2 py-0.5 rounded-full text-white font-medium">Demo</span>
              </h1>
              <p className="text-xs text-sky-100 hidden sm:block">"Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án"</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-1">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${activeTab === 'home' ? 'bg-sky-700 text-white shadow-sm' : 'text-sky-100 hover:bg-sky-500'}`}
            >
              Trang chủ
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${activeTab === 'chat' ? 'bg-sky-700 text-white shadow-sm' : 'text-sky-100 hover:bg-sky-500'}`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Gia sư AI
            </button>
            <button
              onClick={() => setActiveTab('journal')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${activeTab === 'journal' ? 'bg-sky-700 text-white shadow-sm' : 'text-sky-100 hover:bg-sky-500'}`}
            >
              Nhật ký tư duy
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${activeTab === 'leaderboard' ? 'bg-sky-700 text-white shadow-sm' : 'text-sky-100 hover:bg-sky-500'}`}
            >
              Xếp hạng
            </button>
            <button
              onClick={() => setActiveTab('shop')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1 ${activeTab === 'shop' ? 'bg-sky-700 text-white shadow-sm' : 'text-sky-100 hover:bg-sky-500'}`}
            >
              <Gift className="w-4 h-4 text-amber-300" />
              Đổi quà
            </button>
            {role === 'teacher' && (
              <button
                onClick={() => setActiveTab('teacher')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1 ${activeTab === 'teacher' ? 'bg-amber-600 text-white shadow-sm' : 'bg-sky-700 text-amber-200 hover:bg-sky-500'}`}
              >
                <Users className="w-4 h-4" />
                Quản lý lớp
              </button>
            )}
          </nav>

          {/* Right Controls & Role Switcher */}
          <div className="flex items-center space-x-3">
            {role === 'student' && (
              <div className="flex items-center bg-amber-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-sm">
                <span className="mr-1.5">🌰</span> {chestnuts} hạt dẻ
              </div>
            )}
            
            <div className="relative group">
              <button className="bg-sky-700 hover:bg-sky-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition shadow-sm">
                <span>{role === 'student' ? '👤 Học sinh demo' : '👩‍🏫 Giáo viên demo'}</span>
              </button>
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1 hidden group-hover:block hover:block z-50 text-slate-700">
                <button
                  onClick={() => { setRole('student'); setActiveTab('chat'); }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-sky-50 flex items-center gap-2"
                >
                  <span>🎓</span> Học sinh demo
                </button>
                <button
                  onClick={() => { setRole('teacher'); setActiveTab('teacher'); }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-sky-50 flex items-center gap-2 text-amber-700 font-semibold"
                >
                  <span>👩‍🏫</span> Giáo viên demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {selfTestSuccess && (
          <div className="mb-6 bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center justify-between animate-bounce">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎉</span>
              <div>
                <h4 className="font-bold text-lg">Tuyệt vời! Bạn đã hoàn thành cổng tự thử!</h4>
                <p className="text-sm text-emerald-100">+5 Hạt dẻ 🌰 và +20 điểm tư duy đã được cộng vào tài khoản.</p>
              </div>
            </div>
            <button onClick={() => setSelfTestSuccess(false)} className="text-white hover:bg-emerald-600 p-1 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* ================= TAB: HOME ================= */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <div className="max-w-2xl relative z-10">
                <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block shadow-sm">
                  Gia sư AI học đường
                </span>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 leading-tight">
                  Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án
                </h2>
                <p className="text-sky-100 text-base sm:text-lg mb-8 leading-relaxed">
                  ThinkBridge đồng hành cùng học sinh trên con đường chinh phục tri thức. Không làm hộ ngay từ đầu, AI giúp bạn tự tin tư duy từng bước nhỏ và nhận thưởng hạt dẻ xứng đáng!
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => { setRole('student'); setActiveTab('chat'); }}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg transition flex items-center gap-2 transform hover:-translate-y-0.5"
                  >
                    <Sparkles className="w-5 h-5" />
                    Bắt đầu hỏi bài cùng AI
                  </button>
                  <button
                    onClick={() => setActiveTab('journal')}
                    className="bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 rounded-2xl backdrop-blur-md transition border border-white/20 flex items-center gap-2"
                  >
                    Xem Nhật ký tư duy
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col items-start hover:shadow-md transition">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 font-black text-xl flex items-center justify-center mb-4">
                  1
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Hỏi bài & Gửi ảnh</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Gửi câu hỏi bài tập Toán, Lý, Hóa hoặc chụp ảnh đề bài. AI sẽ phân tích và bắt đầu đồng hành cùng bạn.
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col items-start hover:shadow-md transition">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 font-black text-xl flex items-center justify-center mb-4">
                  2
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Tự thử với gợi ý</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  AI hướng dẫn từng bước gợi mở. Khi muốn xem lời giải sớm, bạn cần viết ít nhất một bước làm của mình để qua cổng tự thử.
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col items-start hover:shadow-md transition">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-xl flex items-center justify-center mb-4">
                  3
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Nhận thưởng hạt dẻ</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Học tập có trách nhiệm, chủ động tư duy sẽ giúp bạn tích lũy hạt dẻ 🌰 đổi lấy quà tặng hấp dẫn và thăng hạng!
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-black mb-2">Trải nghiệm ngay bản Demo ThinkBridge</h3>
                <p className="text-amber-100 text-sm">
                  Bạn muốn khám phá giao diện học sinh hay bảng điều khiển của giáo viên? Chọn ngay bên dưới nhé!
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => { setRole('student'); setActiveTab('chat'); }}
                  className="bg-white text-orange-600 font-bold px-5 py-3 rounded-xl shadow hover:bg-amber-50 transition flex items-center gap-2"
                >
                  <span>🎓</span> Học sinh demo
                </button>
                <button
                  onClick={() => { setRole('teacher'); setActiveTab('teacher'); }}
                  className="bg-sky-900 text-white font-bold px-5 py-3 rounded-xl shadow hover:bg-sky-800 transition flex items-center gap-2"
                >
                  <span>👩‍🏫</span> Giáo viên demo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: CHAT (AI TUTOR) ================= */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
            <div className="hidden lg:flex lg:col-span-1 bg-white rounded-3xl p-5 shadow-sm border border-sky-100 flex-col justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-2xl">
                    🦉
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Gia sư AI Thầy Cú</h3>
                    <p className="text-xs text-emerald-600 font-medium">● Đang sẵn sàng hướng dẫn</p>
                  </div>
                </div>

                <div className="bg-sky-50 rounded-2xl p-4 mb-6 border border-sky-100">
                  <h4 className="text-xs font-bold text-sky-800 uppercase tracking-wider mb-2">Quy tắc học tập</h4>
                  <ul className="text-xs text-slate-600 space-y-2">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                      <span>AI không làm hộ ngay từ đầu mà dẫn dắt từng bước.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>Bấm "Xem lời giải" sớm cần qua cổng tự thử.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Nhận hạt dẻ 🌰 khi chăm chỉ suy nghĩ.</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-amber-800">Hạt dẻ của bạn</span>
                  <span className="text-lg">🌰</span>
                </div>
                <div className="text-2xl font-black text-amber-600">{chestnuts}</div>
                <p className="text-[11px] text-amber-700 mt-1">Dùng để đổi quà thú vị ở cửa hàng!</p>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-sky-100 flex flex-col overflow-hidden">
              <div className="px-6 py-4 bg-sky-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-500 w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-inner">
                    🤖
                  </div>
                  <div>
                    <h3 className="font-bold text-base">Phòng hỏi bài thông minh</h3>
                    <p className="text-xs text-sky-100">Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMessages([{ role: 'model', content: 'Đã làm mới cuộc hội thoại! Em muốn hỏi bài toán nào tiếp theo?', timestamp: 'Bây giờ' }])}
                    className="bg-sky-700 hover:bg-sky-800 text-xs px-3 py-1.5 rounded-lg text-white font-medium flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Làm mới
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start gap-3 max-w-[85%] sm:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 font-bold shadow-sm ${msg.role === 'user' ? 'bg-sky-600 text-sm' : 'bg-amber-500 text-base'}`}>
                        {msg.role === 'user' ? '👤' : '🦉'}
                      </div>
                      <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${msg.role === 'user' ? 'bg-sky-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'}`}>
                        {msg.image && (
                          <div className="mb-3 rounded-xl overflow-hidden border border-white/20">
                            <img src={msg.image} alt="Uploaded homework" className="max-h-48 object-cover w-full" />
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        <span className={`block text-[10px] mt-1.5 text-right ${msg.role === 'user' ? 'text-sky-200' : 'text-slate-400'}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white animate-spin">
                        ✨
                      </div>
                      <p className="text-sm text-slate-500 font-medium">Thầy AI đang suy nghĩ hướng dẫn từng bước...</p>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="px-6 py-2 bg-white border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 font-semibold mr-2">Gợi ý nhanh:</span>
                <button
                  onClick={() => handleQuickAction('hint')}
                  className="bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-sky-200 transition flex items-center gap-1 shadow-xs"
                >
                  💡 Gợi ý thêm
                </button>
                <button
                  onClick={() => handleQuickAction('continue')}
                  className="bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-sky-200 transition flex items-center gap-1 shadow-xs"
                >
                  🚀 Tiếp tục
                </button>
                <button
                  onClick={() => handleQuickAction('solution')}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1.5 rounded-full border border-amber-300 transition flex items-center gap-1 shadow-xs"
                >
                  🔑 Xem lời giải (Cổng tự thử)
                </button>
              </div>

              <div className="p-4 bg-white border-t border-slate-200">
                {selectedImage && (
                  <div className="mb-3 flex items-center gap-2 bg-sky-50 p-2 rounded-xl border border-sky-200 max-w-xs">
                    <img src={selectedImage} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 text-xs truncate">
                      <span className="font-semibold text-slate-700">Đã đính kèm ảnh bài tập</span>
                    </div>
                    <button onClick={() => setSelectedImage(null)} className="text-slate-400 hover:text-slate-600 p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 p-3 rounded-2xl transition flex items-center justify-center">
                    <ImageIcon className="w-5 h-5" />
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  <input
                    type="text"
                    value={inputMessage}
                    onChange={e => setInputMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Nhập câu hỏi bài tập của bạn ở đây..."
                    className="flex-1 bg-slate-100 border border-transparent focus:border-sky-500 focus:bg-white px-4 py-3 rounded-2xl text-sm focus:outline-none transition"
                  />

                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || (!inputMessage.trim() && !selectedImage)}
                    className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white p-3 rounded-2xl transition shadow-md flex items-center justify-center font-bold"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: JOURNAL ================= */}
        {activeTab === 'journal' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-sky-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Nhật ký tư duy tuần này</h3>
                  <p className="text-sm text-slate-500">Khen ngợi sự chủ động – Cùng bạn tiến bộ mỗi ngày</p>
                </div>
                <div className="bg-amber-100 text-amber-700 font-bold px-4 py-2 rounded-2xl text-sm flex items-center gap-2">
                  <span>🎯</span> Mục tiêu tuần: 5 bài tự thử
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-sky-50 rounded-2xl p-6 border border-sky-100 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-sky-600 text-white flex items-center justify-center text-xl font-bold mb-3 shadow">
                    🛡️
                  </div>
                  <span className="text-3xl font-black text-slate-900 mb-1">85%</span>
                  <h4 className="font-bold text-slate-700 text-sm mb-1">Tự thử trước khi hỏi</h4>
                  <p className="text-xs text-slate-500">Rất tuyệt vời! Bạn có ý thức tự suy nghĩ cao trước khi nhờ AI trợ giúp.</p>
                </div>

                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500 text-white flex items-center justify-center text-xl font-bold mb-3 shadow">
                    ⚡
                  </div>
                  <span className="text-3xl font-black text-slate-900 mb-1">90%</span>
                  <h4 className="font-bold text-slate-700 text-sm mb-1">Tỷ lệ chủ động</h4>
                  <p className="text-xs text-slate-500">Bạn tích cực tương tác và hoàn thành các gợi ý từ gia sư.</p>
                </div>

                <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xl font-bold mb-3 shadow">
                    📝
                  </div>
                  <span className="text-3xl font-black text-slate-900 mb-1">24</span>
                  <h4 className="font-bold text-slate-700 text-sm mb-1">Số bước làm đã gửi</h4>
                  <p className="text-xs text-slate-500">Đã ghi nhận 24 bước giải tự viết ra nháp trong tuần.</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-2xl p-6 text-white shadow flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">🌟</span>
                  <div>
                    <h4 className="font-bold text-lg">Lời nhắn từ Thầy Cú AI</h4>
                    <p className="text-sm text-sky-100">"Không có học sinh dốt, chỉ có học sinh chưa tìm đúng phương pháp tự suy nghĩ. Em đang làm rất tốt, hãy tiếp tục phát huy nhé!"</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('chat')}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl shadow transition whitespace-nowrap"
                >
                  Hỏi bài ngay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: LEADERBOARD ================= */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-sky-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Bảng xếp hạng ThinkBridge</h3>
                  <p className="text-sm text-slate-500">Vinh danh các "chiến thần" tự học và tư duy tích cực</p>
                </div>
                <div className="flex gap-2">
                  <span className="bg-sky-100 text-sky-700 text-xs font-bold px-3 py-1.5 rounded-xl">Đồng</span>
                  <span className="bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl">Bạc</span>
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-xl">Vàng</span>
                  <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1.5 rounded-xl">Bạch kim</span>
                </div>
              </div>

              <div className="space-y-3">
                {students.sort((a, b) => b.points - a.points).map((stu, index) => (
                  <div
                    key={stu.id}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition ${index === 0 ? 'bg-amber-50 border-amber-300 shadow-sm' : index === 1 ? 'bg-slate-50 border-slate-200' : index === 2 ? 'bg-orange-50/50 border-orange-200' : 'bg-white border-slate-100'}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center ${index === 0 ? 'bg-amber-500 text-white shadow' : index === 1 ? 'bg-slate-400 text-white' : index === 2 ? 'bg-amber-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {index + 1}
                      </div>
                      <div className="text-2xl">{stu.avatar}</div>
                      <div>
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          {stu.name}
                          {index === 0 && <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full font-semibold">Top 1</span>}
                        </h4>
                        <p className="text-xs text-slate-500">Hạng: <span className="font-semibold text-sky-700">{stu.tier}</span> • Tự thử: {stu.selfTestRate}%</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-black text-amber-600 flex items-center justify-end gap-1">
                          <span>🌰</span> {stu.chestnuts}
                        </div>
                        <span className="text-xs text-slate-500">{stu.points} điểm tư duy</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: SHOP ================= */}
        {activeTab === 'shop' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-sky-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Cửa hàng hạt dẻ 🌰</h3>
                  <p className="text-sm text-slate-500">Đổi quà tặng thiết thực bằng số hạt dẻ tích lũy của bạn</p>
                </div>
                <div className="bg-amber-500 text-white px-4 py-2 rounded-2xl font-bold flex items-center gap-2 shadow-sm">
                  <span>🌰</span> Bạn có: {chestnuts} hạt dẻ
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {SHOP_ITEMS.map(item => (
                  <div key={item.id} className="bg-sky-50/50 rounded-3xl p-6 border border-sky-100 flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-4xl p-3 bg-white rounded-2xl shadow-xs">{item.icon}</span>
                        <span className="bg-amber-100 text-amber-800 font-bold px-3 py-1 rounded-full text-sm flex items-center gap-1 shadow-xs">
                          <span>🌰</span> {item.cost} hạt dẻ
                        </span>
                      </div>
                      <h4 className="font-bold text-lg text-slate-900 mb-1">{item.name}</h4>
                      <p className="text-sm text-slate-600 mb-4">{item.desc}</p>
                    </div>

                    <button
                      onClick={() => buyItem(item)}
                      disabled={chestnuts < item.cost}
                      className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-2xl shadow transition flex items-center justify-center gap-2"
                    >
                      <Gift className="w-4 h-4" />
                      {chestnuts >= item.cost ? 'Đổi quà ngay' : 'Chưa đủ hạt dẻ'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: TEACHER DASHBOARD ================= */}
        {activeTab === 'teacher' && role === 'teacher' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-sky-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Bảng điều khiển giáo viên</h3>
                  <p className="text-sm text-slate-500">Theo dõi tiến độ, mức rủi ro và can thiệp kịp thời cho học sinh</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center bg-slate-100 px-3 py-2 rounded-2xl border border-slate-200">
                    <Search className="w-4 h-4 text-slate-400 mr-2" />
                    <input
                      type="text"
                      placeholder="Tìm kiếm học sinh..."
                      value={teacherSearchQuery}
                      onChange={e => setTeacherSearchQuery(e.target.value)}
                      className="bg-transparent text-sm focus:outline-none"
                    />
                  </div>
                  <select
                    value={teacherFilterRisk}
                    onChange={e => setTeacherFilterRisk(e.target.value)}
                    className="bg-slate-100 border border-slate-200 px-3 py-2 rounded-2xl text-sm font-medium text-slate-700 focus:outline-none"
                  >
                    <option value="all">Tất cả mức độ</option>
                    <option value="green">🟢 An toàn (Xanh)</option>
                    <option value="yellow">🟡 Cần chú ý (Vàng)</option>
                    <option value="red">🔴 Cần giúp đỡ (Đỏ)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-sky-50 p-5 rounded-2xl border border-sky-100">
                  <span className="text-xs text-sky-700 font-bold uppercase tracking-wider">Tổng số học sinh</span>
                  <div className="text-3xl font-black text-slate-900 mt-1">{students.length}</div>
                </div>
                <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
                  <span className="text-xs text-emerald-700 font-bold uppercase tracking-wider">Học tốt (Xanh)</span>
                  <div className="text-3xl font-black text-emerald-700 mt-1">
                    {students.filter(s => s.riskLevel === 'green').length}
                  </div>
                </div>
                <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200">
                  <span className="text-xs text-amber-700 font-bold uppercase tracking-wider">Cần chú ý (Vàng)</span>
                  <div className="text-3xl font-black text-amber-700 mt-1">
                    {students.filter(s => s.riskLevel === 'yellow').length}
                  </div>
                </div>
                <div className="bg-rose-50 p-5 rounded-2xl border border-rose-200">
                  <span className="text-xs text-rose-700 font-bold uppercase tracking-wider">Cần giúp gấp (Đỏ)</span>
                  <div className="text-3xl font-black text-rose-700 mt-1">
                    {students.filter(s => s.riskLevel === 'red').length}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Học sinh</th>
                      <th className="py-3 px-4">Mức rủi ro</th>
                      <th className="py-3 px-4">Tự thử trước khi hỏi</th>
                      <th className="py-3 px-4">Tỷ lệ chủ động</th>
                      <th className="py-3 px-4">Hạt dẻ 🌰</th>
                      <th className="py-3 px-4">Ghi chú can thiệp</th>
                      <th className="py-3 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {students
                      .filter(s => teacherFilterRisk === 'all' || s.riskLevel === teacherFilterRisk)
                      .filter(s => s.name.toLowerCase().includes(teacherSearchQuery.toLowerCase()))
                      .map(stu => (
                        <tr key={stu.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-4 px-4 font-bold text-slate-900 flex items-center gap-3">
                            <span className="text-2xl">{stu.avatar}</span>
                            <div>
                              <div>{stu.name}</div>
                              <span className="text-xs text-slate-400 font-normal">Hoạt động: {stu.lastActive}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${stu.riskLevel === 'green' ? 'bg-emerald-100 text-emerald-800' : stu.riskLevel === 'yellow' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                              {stu.riskLevel === 'green' ? '🟢 An toàn' : stu.riskLevel === 'yellow' ? '🟡 Chú ý' : '🔴 Cần giúp'}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-700">
                            {stu.selfTestRate}%
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-700">
                            {stu.activeRate}%
                          </td>
                          <td className="py-4 px-4 font-bold text-amber-600">
                            🌰 {stu.chestnuts}
                          </td>
                          <td className="py-4 px-4">
                            {editingNoteStudentId === stu.id ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={tempNoteText}
                                  onChange={e => setTempNoteText(e.target.value)}
                                  className="bg-slate-100 border border-slate-300 px-3 py-1 rounded-xl text-xs focus:outline-none"
                                />
                                <button
                                  onClick={() => {
                                    setStudents(students.map(s => s.id === stu.id ? { ...s, note: tempNoteText } : s));
                                    setEditingNoteStudentId(null);
                                  }}
                                  className="bg-sky-600 text-white text-xs px-2.5 py-1 rounded-xl font-bold"
                                >
                                  Lưu
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-600 italic max-w-xs truncate block">
                                {stu.note || 'Chưa có ghi chú...'}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={() => {
                                setEditingNoteStudentId(stu.id);
                                setTempNoteText(stu.note || '');
                              }}
                              className="bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs px-3 py-1.5 rounded-xl font-semibold transition"
                            >
                              Ghi chú
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-700 mb-1">ThinkBridge – Nền tảng Gia sư AI có trách nhiệm</p>
        <p>"Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án"</p>
      </footer>

      {showSelfTestModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-100 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-amber-600 font-bold text-lg">
                <span className="text-2xl">🔒</span> Cổng tự thử ThinkBridge
              </div>
              <button onClick={() => setShowSelfTestModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              Bạn đang muốn xem lời giải sớm. Để rèn luyện tư duy, hãy viết ít nhất <span className="font-bold text-sky-600">một bước làm hoặc suy nghĩ của mình</span> vào ô dưới đây trước khi mở khóa đáp án nhé!
            </p>

            <textarea
              rows={4}
              value={selfTestStepInput}
              onChange={e => setSelfTestStepInput(e.target.value)}
              placeholder="Ví dụ: Theo em bước đầu tiên là đặt ẩn x cho quãng đường AB..."
              className="w-full bg-slate-50 border border-slate-200 focus:border-sky-500 focus:bg-white p-3 rounded-2xl text-sm focus:outline-none mb-4 transition"
            />

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowSelfTestModal(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={submitSelfTest}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl shadow transition flex items-center gap-2 text-sm"
              >
                <Unlock className="w-4 h-4" />
                Nộp bước làm & Mở lời giải (+5 🌰)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
