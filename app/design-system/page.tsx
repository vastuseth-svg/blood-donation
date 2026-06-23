"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import BloodGroupBadge from "@/components/ui/BloodGroupBadge";
import Alert from "@/components/ui/Alert";
import { Input, Select, Checkbox } from "@/components/ui/Input";

export default function DesignSystemPage() {
  const [loading, setLoading] = useState(false);
  const [alertOpen, setAlertOpen] = useState(true);
  const [allocatedUnits, setAllocatedUnits] = useState(2);
  const [checked, setChecked] = useState(false);
  const total = 4;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full text-foreground space-y-12 transition-colors duration-200">
      {/* Header */}
      <div className="border-b border-border-custom pb-6">
        <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-1">RaktSeva BDMS</span>
        <h1 className="text-display text-foreground leading-none tracking-tight">Clinical Design Sandbox</h1>
        <p className="mt-4 text-base text-muted-custom">
          Interactive showcase of RaktSeva's trust-first medical design system components, clean elevation rules, and color palettes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Specs */}
        <div className="lg:col-span-1 space-y-8">
          <div>
            <h2 className="text-xl font-bold mb-4 border-b border-border-custom pb-2">Medical Core Palette</h2>
            <div className="flex flex-col gap-2.5 text-xs font-semibold">
              <div className="bg-primary text-white p-3 rounded-lg flex justify-between items-center shadow-sm">
                <span>Primary Red</span>
                <span>#B91C1C</span>
              </div>
              <div className="bg-secondary text-white p-3 rounded-lg flex justify-between items-center shadow-sm">
                <span>Secondary Trust Blue</span>
                <span>#1D4ED8</span>
              </div>
              <div className="bg-amber-500 text-white p-3 rounded-lg flex justify-between items-center shadow-sm">
                <span>Accent Alert Amber</span>
                <span>#F59E0B</span>
              </div>
              <div className="bg-white text-slate-900 border border-border-custom p-3 rounded-lg flex justify-between items-center">
                <span>Surface Background</span>
                <span>#FFFFFF</span>
              </div>
              <div className="bg-slate-50 text-slate-700 border border-border-custom p-3 rounded-lg flex justify-between items-center">
                <span>App Background</span>
                <span>#F8FAFC</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 border-b border-border-custom pb-2">Strict Rules</h2>
            <ul className="text-xs space-y-2 text-muted-custom list-disc pl-4 leading-relaxed font-sans">
              <li>Use red <span className="font-extrabold text-primary">ONLY</span> for urgency, requests, or blood-related critical actions.</li>
              <li>Keep UI dense but readable for fast operational scanning.</li>
              <li>Row hover highlight is active on tables with pagination always visible.</li>
              <li>No decorative serif fonts allowed (removes emotional ambiguity).</li>
              <li>Tabular alignment is enforced for numeric metrics.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Interactive Elements */}
        <div className="lg:col-span-2 space-y-8">
          {alertOpen && (
            <Alert variant="error" title="Critical Stock Warning" onClose={() => setAlertOpen(false)}>
              O- negative whole blood inventory is critically low. Direct drives auto-initialized.
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Urgent Request Card Demo */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-custom">Clinical Request Card</h3>
              <Card variant="featured" className="flex flex-col justify-between h-[310px]">
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300 border border-red-200/50 animate-pulse font-sans">
                        🚨 Emergency Order
                      </span>
                      <h4 className="text-base font-bold text-foreground mt-2">Patient: Aditya Patil</h4>
                      <p className="text-[10px] text-muted-custom font-mono mt-0.5">ID: REQ-F204 | Sassoon Hospital</p>
                    </div>
                    <BloodGroupBadge bloodGroup="O-" size="md" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 text-[11px] font-semibold border-t border-border-custom pt-3 font-mono">
                    <div>
                      <span className="text-muted-custom block font-sans font-medium text-[10px]">Component</span>
                      <span className="text-foreground">PRBC (Red Cells)</span>
                    </div>
                    <div>
                      <span className="text-muted-custom block font-sans font-medium text-[10px]">Target ETA</span>
                      <span className="text-foreground">Immediate (&lt; 2h)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted-custom">Allocation Progress</span>
                      <span className="text-primary font-mono">{allocatedUnits} / {total} Units</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-300 ease-out"
                        style={{ width: `${(allocatedUnits / total) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setAllocatedUnits(p => Math.max(0, p - 1))} disabled={allocatedUnits === 0} className="px-3">
                      -
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setAllocatedUnits(p => Math.min(total, p + 1))} disabled={allocatedUnits === total} className="px-3">
                      +
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => alert("Allocation verified.")} className="flex-grow">
                      Allocate Units
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Interactive Controls Demo */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-custom">Interactive Controls</h3>
              <div className="bg-card border border-border-custom p-6 rounded-2xl space-y-4 shadow-sm">
                <Input label="Search Donor ID" placeholder="Focus displays blue clinical ring..." />
                <Select label="Select Blood Group">
                  <option>O- Negative (Universal)</option>
                  <option>A+ Positive (High Stock)</option>
                </Select>
                <Checkbox label="Confirm medical parameters check" checked={checked} onChange={e => setChecked(e.target.checked)} />
                <Button variant="secondary" loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1200); }} className="w-full">
                  Trigger Process Verification
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
