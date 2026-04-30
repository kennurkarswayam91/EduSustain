import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import { 
  ChevronRight, 
  Search, 
  Book, 
  Layers, 
  MapPin, 
  GraduationCap,
  Play
} from "lucide-react";
import { COMPLETE_CURRICULUM } from "../../data/curriculum";
import { Board, Grade } from "../../types";

interface Props {
  onStart: (config: any) => void;
}

export default function ExamSelector({ onStart }: Props) {
  const [board, setBoard] = useState<Board | "">("");
  const [grade, setGrade] = useState<Grade | "">("");
  const [subject, setSubject] = useState<string>("");
  const [chapterId, setChapterId] = useState<string>("");

  const selectedBoardData = useMemo(() => 
    COMPLETE_CURRICULUM.find(b => b.boardId === board), 
  [board]);

  const selectedGradeData = useMemo(() => 
    selectedBoardData?.grades.find(g => g.grade === grade), 
  [grade, selectedBoardData]);

  const subjects = useMemo(() => 
    selectedGradeData?.subjects.map(s => s.subjectName) || [], 
  [selectedGradeData]);

  const chapters = useMemo(() => 
    selectedGradeData?.subjects.find(s => s.subjectName === subject)?.chapters || [], 
  [subject, selectedGradeData]);

  const handleStart = () => {
    if (board && grade && subject && chapterId) {
      const chapter = chapters.find(c => c.id === chapterId);
      onStart({ board, grade, subject, chapter });
    }
  };

  return (
    <div className="brutal-card bg-white p-8 md:p-12">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 bg-vibrant-teal border-4 border-vibrant-dark rounded-2xl flex items-center justify-center shadow-brutal -rotate-3">
          <Book className="text-vibrant-dark" size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-vibrant-dark tracking-tight">Setup your Focus</h2>
          <p className="font-bold text-vibrant-dark/60">Choose your study parameters to generate questions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        {/* Step 1: Board */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-black text-vibrant-purple uppercase tracking-widest">
            <MapPin size={16} /> 1. Select Board
          </label>
          <div className="grid grid-cols-1 gap-3">
            {["CBSE", "ICSE", "State Board"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setBoard(item as Board);
                  setGrade("");
                  setSubject("");
                  setChapterId("");
                }}
                className={`p-5 rounded-2xl border-4 font-black transition-all text-left ${board === item ? "bg-vibrant-teal border-vibrant-dark text-vibrant-dark shadow-brutal translate-x-[-2px] translate-y-[-2px]" : "bg-white border-vibrant-dark/10 hover:border-vibrant-teal/50"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Class */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-black text-vibrant-purple uppercase tracking-widest">
            <GraduationCap size={16} /> 2. Select Class
          </label>
          <div className="grid grid-cols-3 gap-3">
            {["6", "7", "8", "9", "10", "11", "12"].map((item) => (
              <button
                key={item}
                disabled={!board}
                onClick={() => {
                  setGrade(item as Grade);
                  setSubject("");
                  setChapterId("");
                }}
                className={`p-4 rounded-2xl border-4 font-black transition-all ${!board ? 'opacity-30 cursor-not-allowed' : ''} ${grade === item ? "bg-vibrant-yellow border-vibrant-dark shadow-brutal" : "bg-white border-vibrant-dark/10 hover:border-vibrant-yellow/50"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Subject */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-black text-vibrant-purple uppercase tracking-widest">
            <Layers size={16} /> 3. Select Subject
          </label>
          <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {subjects.length > 0 ? (
              subjects.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setSubject(item);
                    setChapterId("");
                  }}
                  className={`p-5 rounded-2xl border-4 font-black transition-all text-left ${subject === item ? "bg-vibrant-red border-vibrant-dark text-white shadow-brutal translate-x-[-2px] translate-y-[-2px]" : "bg-white border-vibrant-dark/10 hover:border-vibrant-red/50"}`}
                >
                  {item}
                </button>
              ))
             ) : (
              <p className="text-xs font-bold opacity-40 italic">Select board and class first...</p>
             )}
          </div>
        </div>

        {/* Step 4: Chapter */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-black text-vibrant-purple uppercase tracking-widest">
            <Search size={16} /> 4. Select Chapter
          </label>
          <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {chapters.length > 0 ? (
              chapters.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setChapterId(item.id)}
                  className={`p-5 rounded-2xl border-4 font-black transition-all text-left ${chapterId === item.id ? "bg-vibrant-purple border-vibrant-dark text-white shadow-brutal translate-x-[-2px] translate-y-[-2px]" : "bg-white border-vibrant-dark/10 hover:border-vibrant-purple/50"}`}
                >
                  <span className="text-[10px] opacity-50 block mb-1">Chapter {item.chapterNumber}</span>
                  <span className="line-clamp-1">{item.title}</span>
                </button>
              ))
            ) : (
              <p className="text-xs font-bold opacity-40 italic">Select subject first...</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-16 flex justify-center">
        <button
          disabled={!chapterId}
          onClick={handleStart}
          className={`px-12 py-6 rounded-2xl font-black text-2xl flex items-center gap-4 transition-all ${
            chapterId 
              ? "bg-vibrant-dark text-white shadow-brutal-purple hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_#4D3BB2] cursor-pointer" 
              : "bg-vibrant-dark/20 text-vibrant-dark/40 cursor-not-allowed"
          }`}
        >
          {chapterId ? <Play className="fill-current" /> : <Layers />}
          {chapterId ? "Start Exam Preparation" : "Select Topic to Start"}
        </button>
      </div>
    </div>
  );
}
