"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { hebrew } from "@/lib/hebrew";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

// Hardcoded available dates and times (will be replaced with real data later)
const AVAILABLE_DATES = [
  "2025-10-07",
  "2025-10-08",
  "2025-10-09",
  "2025-10-10",
  "2025-10-14",
  "2025-10-15",
  "2025-10-16",
];

const AVAILABLE_TIMES = [
  "08:00",
  "09:00",
  "10:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

type BookingData = {
  date: string;
  time: string;
  notes: string;
};

export default function NewBookingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingData, setBookingData] = useState<BookingData>({
    date: "",
    time: "",
    notes: "",
  });

  const handleNext = () => {
    if (currentStep === 1 && bookingData.date && bookingData.time) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.push("/bookings");
    }
  };

  const canProceed = () => {
    if (currentStep === 1) {
      return bookingData.date && bookingData.time;
    }
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <ProgressBar currentStep={currentStep} totalSteps={3} />

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <Step1DateTimeSelection
            bookingData={bookingData}
            setBookingData={setBookingData}
            onNext={handleNext}
            onBack={handleBack}
            canProceed={Boolean(canProceed())}
          />
        )}
        {currentStep === 2 && (
          <Step2Confirmation
            bookingData={bookingData}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}
        {currentStep === 3 && <Step3Success />}
      </AnimatePresence>
    </div>
  );
}

// Progress Bar Component
function ProgressBar({
  currentStep,
  totalSteps,
}: {
  currentStep: number;
  totalSteps: number;
}) {
  const percentage = (currentStep / totalSteps) * 100;
  const isRTL = true;

  const steps = [
    {
      number: 1,
      label: hebrew.bookings?.selectDateTime || "Select Date & Time",
    },
    { number: 2, label: hebrew.bookings?.confirm || "Confirm" },
    { number: 3, label: hebrew.bookings?.done || "Done" },
  ];

  return (
    <div className="mb-8">
      {/* Progress bar */}
      <div className="relative h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden mb-6">
        <motion.div
          className={`absolute top-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full ${
            isRTL ? "right-0" : "left-0"
          }`}
          initial={{ width: "0%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Step indicators */}
      <div className="flex justify-between items-center">
        {steps.map((step) => (
          <div key={step.number} className="flex flex-col items-center flex-1">
            <motion.div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 ${
                currentStep >= step.number
                  ? "bg-emerald-500 text-white"
                  : "bg-neutral-200 dark:bg-neutral-800 text-neutral-400"
              }`}
              initial={{ scale: 0.8 }}
              animate={{ scale: currentStep === step.number ? 1.1 : 1 }}
              transition={{ duration: 0.3 }}
            >
              {currentStep > step.number ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                step.number
              )}
            </motion.div>
            <span
              className={`text-xs text-center ${
                currentStep >= step.number
                  ? "text-emerald-600 dark:text-emerald-400 font-medium"
                  : "text-neutral-400"
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Step 1: Date & Time Selection
function Step1DateTimeSelection({
  bookingData,
  setBookingData,
  onNext,
  onBack,
  canProceed,
}: {
  bookingData: BookingData;
  setBookingData: (data: BookingData) => void;
  onNext: () => void;
  onBack: () => void;
  canProceed: boolean;
}) {
  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
          {hebrew.bookings?.scheduleWorkout || "Schedule Your Workout"}
        </h2>

        {/* Date Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
            <CalendarIcon className="w-4 h-4" />
            {hebrew.bookings?.selectDate || "Select Date"}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {AVAILABLE_DATES.map((date) => {
              const dateObj = new Date(date + "T00:00:00");
              const locale = "he-IL";
              const dayName = dateObj.toLocaleDateString(locale, {
                weekday: "short",
              });
              const dayNum = dateObj.getDate();
              const monthName = dateObj.toLocaleDateString(locale, {
                month: "short",
              });

              return (
                <motion.button
                  key={date}
                  onClick={() => setBookingData({ ...bookingData, date })}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    bookingData.date === date
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                      : "border-neutral-200 dark:border-neutral-700 hover:border-emerald-300"
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {dayName}
                  </div>
                  <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {dayNum}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {monthName}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Time Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
            <Clock className="w-4 h-4" />
            {hebrew.bookings?.selectTime || "Select Time"}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {AVAILABLE_TIMES.map((time) => (
              <motion.button
                key={time}
                onClick={() => setBookingData({ ...bookingData, time })}
                className={`p-3 rounded-lg border-2 font-medium transition-all ${
                  bookingData.time === time
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                    : "border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-emerald-300"
                }`}
                whileTap={{ scale: 0.95 }}
              >
                {time}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
            <MessageSquare className="w-4 h-4" />
            {hebrew.bookings?.notes || "Notes"} (
            {hebrew.common?.optional || "Optional"})
          </label>
          <Textarea
            value={bookingData.notes}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setBookingData({ ...bookingData, notes: e.target.value })
            }
            placeholder={
              hebrew.bookings?.notesPlaceholder ||
              "Any special requests or notes..."
            }
            className="min-h-[100px]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onBack} className="flex-1">
            <ArrowLeft className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 rtl:rotate-180" />
            {hebrew.common?.back || "Back"}
          </Button>
          <Button onClick={onNext} disabled={!canProceed} className="flex-1">
            {hebrew.common?.next || "Next"}
            <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

// Step 2: Confirmation
function Step2Confirmation({
  bookingData,
  onNext,
  onBack,
}: {
  bookingData: BookingData;
  onNext: () => void;
  onBack: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    const ctx = gsap.context(() => {
      // GSAP Timeline for beautiful staggered animations
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.3, // Wait for Framer Motion entrance to complete
      });

      // Set initial states for child elements only
      gsap.set(".detail-card", { opacity: 1, y: 0 });
      gsap.set(".icon-wrapper", { scale: 1, rotation: 0 });

      // Stagger animate each detail card with bounce effect (using Y instead of X to avoid RTL issues)
      tl.from(".detail-card", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.12,
        ease: "back.out(1.7)",
      });

      // Animate icons with rotation and scale
      tl.from(
        ".icon-wrapper",
        {
          scale: 0,
          rotation: -180,
          duration: 0.6,
          stagger: 0.1,
          ease: "back.out(2)",
        },
        "-=0.7"
      );

      // Pulse effect on icons
      tl.to(
        ".icon-wrapper",
        {
          scale: 1.15,
          duration: 0.25,
          stagger: 0.08,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
        },
        "-=0.2"
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + "T00:00:00");
    const locale = "he-IL";
    return date.toLocaleDateString(locale, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
    >
      <Card ref={cardRef} className="p-6 space-y-6 overflow-hidden">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
            {hebrew.bookings?.confirmBooking || "Confirm Your Booking"}
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400">
            {hebrew.bookings?.reviewDetails ||
              "Please review your booking details"}
          </p>
        </div>

        {/* Booking Details */}
        <div className="space-y-4 bg-neutral-50 dark:bg-neutral-900 p-6 rounded-xl">
          <div className="detail-card flex items-start gap-4">
            <div className="icon-wrapper w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <CalendarIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1">
              <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">
                {hebrew.bookings?.selectDate || "Date"}
              </div>
              <div className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {formatDate(bookingData.date)}
              </div>
            </div>
          </div>

          <div className="detail-card flex items-start gap-4">
            <div className="icon-wrapper w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1">
              <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">
                {hebrew.bookings?.time || "Time"}
              </div>
              <div className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {bookingData.time}
              </div>
            </div>
          </div>

          {bookingData.notes && (
            <div className="detail-card flex items-start gap-4">
              <div className="icon-wrapper w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">
                  {hebrew.bookings?.notes || "Notes"}
                </div>
                <div className="text-neutral-900 dark:text-neutral-100">
                  {bookingData.notes}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onBack} className="flex-1">
            <ArrowLeft className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0 rtl:rotate-180" />
            {hebrew.common?.back || "Back"}
          </Button>
          <Button
            onClick={onNext}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
          >
            {hebrew.bookings?.proceedToPayment || "Proceed to Payment"}
            <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

// Step 3: Success Screen with BOMBASTIC GSAP animations
function Step3Success() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const checkCircleRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !containerRef.current ||
      !checkCircleRef.current ||
      !titleRef.current ||
      !subtitleRef.current ||
      !buttonRef.current
    )
      return;

    const ctx = gsap.context(() => {
      // Set initial states to ensure visibility
      gsap.set(containerRef.current, { opacity: 1, scale: 1, rotation: 0 });
      gsap.set(checkCircleRef.current, { opacity: 1, scale: 1, rotation: 0 });
      gsap.set(titleRef.current, { opacity: 1, y: 0 });
      gsap.set(subtitleRef.current, { opacity: 1, y: 0 });
      gsap.set(buttonRef.current, { opacity: 1, scale: 1 });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      // Card explosion entrance
      tl.from(containerRef.current, {
        scale: 0.5,
        opacity: 0,
        rotation: -10,
        duration: 0.6,
        ease: "back.out(2)",
      });

      // Mega bounce check circle with rotation
      tl.from(
        checkCircleRef.current,
        {
          scale: 0,
          rotation: 360,
          duration: 0.8,
          ease: "elastic.out(1, 0.5)",
        },
        "-=0.2"
      );

      // Pulse the check circle
      tl.to(checkCircleRef.current, {
        scale: 1.2,
        duration: 0.3,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
      });

      // Bouncy title entrance from top
      tl.from(
        titleRef.current,
        {
          y: -50,
          opacity: 0,
          duration: 0.6,
          ease: "bounce.out",
        },
        "-=0.4"
      );

      // Subtle shake on title for emphasis
      tl.to(titleRef.current, {
        x: -5,
        duration: 0.1,
        yoyo: true,
        repeat: 3,
        ease: "power1.inOut",
      });

      // Slide subtitle from bottom with bounce
      tl.from(
        subtitleRef.current,
        {
          y: 30,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(1.7)",
        },
        "-=0.3"
      );

      // Button pop with elastic bounce
      tl.from(
        buttonRef.current,
        {
          scale: 0,
          opacity: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.6)",
        },
        "-=0.2"
      );

      // Continuous floating animation on check circle
      gsap.to(checkCircleRef.current, {
        y: -10,
        duration: 1.5,
        yoyo: true,
        repeat: -1,
        ease: "power1.inOut",
      });

      // Subtle rotation animation on the card
      gsap.to(containerRef.current, {
        rotateY: 5,
        duration: 3,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="text-center"
      style={{ perspective: 1000 }}
    >
      <Card
        ref={containerRef}
        className="p-8 space-y-6 relative overflow-hidden"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Confetti Animation */}
        <Confetti />

        <div
          ref={checkCircleRef}
          className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/50"
        >
          <CheckCircle className="w-14 h-14 text-white drop-shadow-lg" />
        </div>

        <div>
          <h2
            ref={titleRef}
            className="text-4xl font-extrabold text-neutral-900 dark:text-neutral-100 mb-3 bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent"
          >
            {hebrew.bookings?.seeYouSoon || "See You Soon!"}
          </h2>
          <p
            ref={subtitleRef}
            className="text-lg text-neutral-600 dark:text-neutral-400"
          >
            {hebrew.bookings?.bookingSuccess ||
              "Your workout has been scheduled successfully"}
          </p>
        </div>

        <div ref={buttonRef} className="pt-4">
          <Button
            onClick={() => router.push("/bookings")}
            size="lg"
            className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            {hebrew.bookings?.viewBookings || "View My Bookings"}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

// Confetti Component
function Confetti() {
  const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 2,
    color: [
      "bg-emerald-500",
      "bg-blue-500",
      "bg-yellow-500",
      "bg-pink-500",
      "bg-purple-500",
    ][Math.floor(Math.random() * 5)],
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {confettiPieces.map((piece) => (
        <motion.div
          key={piece.id}
          className={`absolute w-2 h-2 ${piece.color} rounded-full`}
          style={{ left: `${piece.left}%`, top: "-10%" }}
          animate={{
            y: ["0vh", "110vh"],
            x: [0, (Math.random() - 0.5) * 100],
            rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: "linear",
            repeat: 0,
          }}
        />
      ))}
    </div>
  );
}
