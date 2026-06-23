"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { savePreDonorData, getPreDonorData, clearPreDonorData } from "@/lib/mockEngine";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Input";

export default function DonorEntryPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    bloodGroup: "O+",
    phone: "",
    city: "",
    weightOk: "",
    recentIllness: "",
    recentDonation: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const draft = getPreDonorData();
    if (draft) {
      setFormData(prev => ({
        ...prev,
        ...draft,
        age: draft.age ? String(draft.age) : "",
      }));
    }
  }, []);

  useEffect(() => {
    if (formData.name || formData.phone || formData.city) {
      const dataToSave = {
        ...formData,
        age: formData.age ? parseInt(formData.age, 10) : undefined,
      };
      savePreDonorData(dataToSave);
    }
  }, [formData]);

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Full Name is required.";
    
    const parsedAge = parseInt(formData.age, 10);
    if (isNaN(parsedAge)) {
      errors.age = "Please enter a valid age.";
    } else if (parsedAge < 18) {
      errors.age = "Eligibility: Minimum age is 18 years under NBTC guidelines.";
    } else if (parsedAge > 65) {
      errors.age = "Eligibility: Maximum age is 65 years under NBTC guidelines.";
    }

    if (!formData.gender) errors.gender = "Please select your gender.";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required.";
    } else if (!/^\d{10}$/.test(formData.phone.trim())) {
      errors.phone = "Phone number must be exactly 10 digits.";
    }

    if (!formData.city.trim()) errors.city = "City/District is required.";
    if (!formData.bloodGroup) errors.bloodGroup = "Please select your blood group.";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors: Record<string, string> = {};
    if (!formData.weightOk) errors.weightOk = "Weight confirmation is required.";
    if (!formData.recentIllness) errors.recentIllness = "This answer is required.";
    if (!formData.recentDonation) errors.recentDonation = "This answer is required.";

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleBack = () => {
    setValidationErrors({});
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && validateStep3()) {
      const isEligible =
        formData.weightOk === "yes" &&
        formData.recentIllness === "no" &&
        formData.recentDonation === "no";

      const finalData = {
        name: formData.name,
        age: parseInt(formData.age, 10),
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        phone: formData.phone,
        city: formData.city,
        isVerified: false,
        role: "donor" as const,
        eligibilityStatus: isEligible ? ("Eligible" as const) : ("Deferred" as const),
      };

      savePreDonorData(finalData);
      router.push("/signup");
    }
  };

  const handleClearDraft = () => {
    clearPreDonorData();
    setFormData({
      name: "",
      age: "",
      gender: "",
      bloodGroup: "O+",
      phone: "",
      city: "",
      weightOk: "",
      recentIllness: "",
      recentDonation: "",
    });
    setStep(1);
    setValidationErrors({});
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full flex-grow flex flex-col justify-center text-foreground animate-scale-in opacity-0">
      <Card className="relative p-6 sm:p-10 shadow-lg border border-border-custom bg-card">
        {formData.name || formData.phone ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearDraft}
            className="absolute top-6 right-6 text-xs text-muted-custom hover:text-foreground font-medium p-1.5 h-auto rounded-lg select-none"
          >
            Clear Form
          </Button>
        ) : null}

        <div className="mb-8">
          <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-1">Donor Registration</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Onboarding Pre-Screening</h1>
          
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center w-full">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-mono transition-colors ${step >= 1 ? "bg-primary text-white" : "bg-background border border-border-custom text-muted-custom"}`}>1</div>
              <div className={`flex-1 h-0.5 mx-2 transition-colors ${step >= 2 ? "bg-primary" : "bg-border-custom"}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-mono transition-colors ${step >= 2 ? "bg-primary text-white" : "bg-background border border-border-custom text-muted-custom"}`}>2</div>
              <div className={`flex-1 h-0.5 mx-2 transition-colors ${step >= 3 ? "bg-primary" : "bg-border-custom"}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-mono transition-colors ${step >= 3 ? "bg-primary text-white" : "bg-background border border-border-custom text-muted-custom"}`}>3</div>
            </div>
          </div>
          <div className="flex justify-between text-[10px] sm:text-xs text-muted-custom font-bold uppercase tracking-wider mt-2">
            <span>Profile Details</span>
            <span>Contact Info</span>
            <span>Health Screening</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Rajesh Kumar"
                error={validationErrors.name}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Age"
                  type="number"
                  id="age"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="Min 18 - Max 65"
                  error={validationErrors.age}
                />

                <Select
                  label="Gender"
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  error={validationErrors.gender}
                >
                  <option value="" className="bg-card text-foreground">Select</option>
                  <option value="Male" className="bg-card text-foreground">Male</option>
                  <option value="Female" className="bg-card text-foreground">Female</option>
                  <option value="Other" className="bg-card text-foreground">Other</option>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Select
                label="Blood Group (If known)"
                id="bloodGroup"
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
              >
                {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map((bg) => (
                  <option key={bg} value={bg} className="bg-card text-foreground">
                    {bg}
                  </option>
                ))}
              </Select>

              <Input
                label="Mobile Number (10-digit)"
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                error={validationErrors.phone}
              />

              <Input
                label="City / District (Maharashtra)"
                type="text"
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="e.g. Pune"
                error={validationErrors.city}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="p-4 bg-background border border-border-custom rounded-xl mb-4">
                <p className="text-xs text-muted-custom leading-normal">
                  According to the National Blood Transfusion Council (NBTC), donors must satisfy basic medical parameters. Please confirm the following questions.
                </p>
              </div>

              <div className="border-b border-border-custom/50 pb-4">
                <span className="block text-sm font-semibold text-foreground mb-2">
                  1. Do you weigh 45 kg or more and feel generally healthy?
                </span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="weightOk"
                      value="yes"
                      checked={formData.weightOk === "yes"}
                      onChange={() => setFormData({ ...formData, weightOk: "yes" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="weightOk"
                      value="no"
                      checked={formData.weightOk === "no"}
                      onChange={() => setFormData({ ...formData, weightOk: "no" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    No
                  </label>
                </div>
                {validationErrors.weightOk && <p className="text-danger text-xs mt-1.5 font-semibold">{validationErrors.weightOk}</p>}
              </div>

              <div className="border-b border-border-custom/50 pb-4">
                <span className="block text-sm font-semibold text-foreground mb-2">
                  2. Have you had any major surgery, tattoo, or piercing in the last 6 months?
                </span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="recentIllness"
                      value="yes"
                      checked={formData.recentIllness === "yes"}
                      onChange={() => setFormData({ ...formData, recentIllness: "yes" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="recentIllness"
                      value="no"
                      checked={formData.recentIllness === "no"}
                      onChange={() => setFormData({ ...formData, recentIllness: "no" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    No
                  </label>
                </div>
                {validationErrors.recentIllness && <p className="text-danger text-xs mt-1.5 font-semibold">{validationErrors.recentIllness}</p>}
              </div>

              <div className="pb-2">
                <span className="block text-sm font-semibold text-foreground mb-2">
                  3. Have you donated blood in the past 90 days?
                </span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="recentDonation"
                      value="yes"
                      checked={formData.recentDonation === "yes"}
                      onChange={() => setFormData({ ...formData, recentDonation: "yes" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    Yes
                  </label>
                  <label className="flex items-center gap-2 text-sm text-foreground/80 cursor-pointer">
                    <input
                      type="radio"
                      name="recentDonation"
                      value="no"
                      checked={formData.recentDonation === "no"}
                      onChange={() => setFormData({ ...formData, recentDonation: "no" })}
                      className="text-primary focus:ring-primary focus-visible:ring-offset-2 bg-background border-border-custom h-4 w-4"
                    />
                    No
                  </label>
                </div>
                {validationErrors.recentDonation && <p className="text-danger text-xs mt-1.5 font-semibold">{validationErrors.recentDonation}</p>}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 border-t border-border-custom/50 gap-4">
            {step > 1 ? (
              <Button
                type="button"
                onClick={handleBack}
                variant="secondary"
                className="w-1/3"
              >
                Back
              </Button>
            ) : (
              <div className="w-1/3"></div>
            )}

            {step < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                variant="primary"
                className="w-1/3 shadow-sm"
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                className="w-1/2 shadow-sm"
              >
                Continue to Signup
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
