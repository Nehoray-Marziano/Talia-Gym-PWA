"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Phone, Calendar, Heart, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { completeOnboarding } from "@/app/actions/onboarding";

/**
 * Onboarding Page
 * 
 * Mandatory form for new users to complete their profile.
 * Users cannot access the app until this is completed.
 */
export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    full_name: "",
    age: "",
    phone: "",
    health_status: "" as "healthy" | "conditional" | "",
    health_notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.full_name.trim()) {
      setError("אנא הזן את שמך המלא");
      return;
    }
    
    if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
      setError("אנא הזן גיל תקין");
      return;
    }
    
    if (!formData.phone.trim()) {
      setError("אנא הזן מספר טלפון");
      return;
    }
    
    if (!formData.health_status) {
      setError("אנא בחר מצב בריאותי");
      return;
    }
    
    if (formData.health_status === "conditional" && !formData.health_notes.trim()) {
      setError("אנא פרט על המצב הבריאותי");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await completeOnboarding({
        full_name: formData.full_name.trim(),
        age: parseInt(formData.age),
        phone: formData.phone.trim(),
        health_status: formData.health_status as "healthy" | "conditional",
        health_notes: formData.health_notes.trim() || null,
      });
      
      if (result.error) {
        setError(result.error);
        return;
      }
      
      // Success - redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError("אירעה שגיאה. אנא נסה שנית.");
      console.error("Onboarding error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center"
            >
              <User className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">
              בואו נכיר!
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              ספר לנו קצת על עצמך כדי שנוכל להתאים את החוויה במיוחד בשבילך
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <User className="w-4 h-4" />
                שם מלא
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="הכנס את שמך המלא"
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                disabled={loading}
              />
            </div>

            {/* Age */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <Calendar className="w-4 h-4" />
                גיל
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="הכנס את גילך"
                min="1"
                max="120"
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                <Phone className="w-4 h-4" />
                טלפון
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="050-1234567"
                className="w-full px-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                disabled={loading}
              />
            </div>

            {/* Health Status */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                <Heart className="w-4 h-4" />
                מצב בריאותי
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, health_status: "healthy", health_notes: "" })}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.health_status === "healthy"
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                      : "border-neutral-200 dark:border-neutral-700 hover:border-emerald-300"
                  }`}
                  disabled={loading}
                >
                  <div className="font-semibold">בריא</div>
                  <div className="text-xs mt-1 text-neutral-600 dark:text-neutral-400">
                    אין מגבלות רפואיות
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, health_status: "conditional" })}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.health_status === "conditional"
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                      : "border-neutral-200 dark:border-neutral-700 hover:border-emerald-300"
                  }`}
                  disabled={loading}
                >
                  <div className="font-semibold">מותנה</div>
                  <div className="text-xs mt-1 text-neutral-600 dark:text-neutral-400">
                    יש מגבלות רפואיות
                  </div>
                </button>
              </div>
            </div>

            {/* Health Notes (conditional) */}
            {formData.health_status === "conditional" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  <FileText className="w-4 h-4" />
                  פרטים נוספים
                </label>
                <Textarea
                  value={formData.health_notes}
                  onChange={(e) => setFormData({ ...formData, health_notes: e.target.value })}
                  placeholder="אנא פרט על המצב הבריאותי והמגבלות (לדוגמה: בעיות ברכיים, כאבי גב, וכו')"
                  className="min-h-[100px]"
                  disabled={loading}
                />
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
              >
                <p className="text-sm text-red-600 dark:text-red-400 text-center">
                  {error}
                </p>
              </motion.div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white py-6 text-lg font-semibold shadow-lg"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  <span>שומר...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>בואו נתחיל!</span>
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </div>
              )}
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
