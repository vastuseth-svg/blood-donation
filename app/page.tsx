"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getStats, getCamps, Camp } from "@/lib/mockEngine";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function LandingPage() {
  const [stats, setStats] = useState({ total_donors: 1204, total_units: 450 });
  const [camps, setCamps] = useState<Camp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStats(getStats());
      setCamps(getCamps().slice(0, 2));
      setLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full flex flex-col">
      {/* Hero Section - 80px vertical rhythm (py-20) with subtle radial gradient */}
      <section className="relative bg-transparent overflow-hidden py-20 lg:py-24 border-b border-border-custom/80 transition-colors duration-200 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
            {/* Left Column */}
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left flex flex-col justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-6 w-fit sm:mx-auto lg:mx-0 animate-slide-up opacity-0">
                <span className="h-1.5 w-1.5 bg-primary rounded-full animate-ping"></span>
                India's Smart Blood Network
              </span>
              <h1 className="text-display text-foreground leading-none tracking-tight font-extrabold animate-slide-up anim-delay-100 opacity-0">
                Save Lives Faster with <span className="text-primary">Smart Blood</span> Management
              </h1>
              <p className="mt-6 text-lg text-muted-custom leading-relaxed max-w-[65ch] sm:mx-auto lg:mx-0 animate-slide-up anim-delay-200 opacity-0">
                Real-time clinical inventory routing and direct camp registration to streamline volunteer blood donations across Maharashtra.
              </p>
              <div className="mt-8 sm:max-w-lg sm:mx-auto lg:mx-0 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in anim-delay-300 opacity-0">
                <Link href="/search" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full">
                    Search Blood
                  </Button>
                </Link>
                <Link href="/donor-entry" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full">
                    Register as Donor
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column - Split Hero layout featuring Visual + Floating Data Cards */}
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:block animate-fade-in anim-delay-200 opacity-0">
              <div className="relative mx-auto w-full rounded-2xl overflow-hidden border border-border-custom/80 bg-background/50 shadow-xl">
                <Image
                  src="/hero.png"
                  alt="Blood Donation Drive"
                  width={600}
                  height={600}
                  priority
                  className="w-full object-cover bg-background hover:scale-[1.01] transition-transform duration-500 ease-out"
                />

                {/* Floating Stat Card 1: Top-left (Safety and compliance indicator) */}
                <div className="absolute top-4 left-4 bg-card/95 backdrop-blur border border-border-custom/80 p-3 rounded-xl shadow-lg flex items-center gap-2.5 max-w-[190px] animate-slide-up anim-delay-300 opacity-0">
                  <span className="text-success bg-success/10 p-1.5 rounded-full text-xs font-bold shrink-0">✓</span>
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-muted-custom">Safety Protocols</span>
                    <span className="text-xs font-extrabold text-foreground">NBTC Certified</span>
                  </div>
                </div>

                {/* Floating Stat Card 2: Bottom-right (Live inventory sync) */}
                <div className="absolute bottom-4 right-4 bg-card/95 backdrop-blur border border-border-custom/80 p-3 rounded-xl shadow-lg flex items-center gap-2.5 max-w-[210px] animate-slide-up anim-delay-400 opacity-0">
                  <span className="text-primary bg-primary/10 p-1.5 rounded-full text-xs shrink-0">🩸</span>
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-muted-custom">Inventory Feed</span>
                    <span className="text-xs font-extrabold text-foreground">Real-time Stock Maps</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats & Trusted Partners - Spacing standard layout */}
      <section className="bg-transparent border-b border-border-custom/50 py-12 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse bg-border-custom/50 h-16 rounded-xl"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center items-center">
              <div>
                <span className="block text-4xl font-extrabold text-primary font-mono">{stats.total_donors}</span>
                <span className="mt-1.5 block text-label-custom text-muted-custom">Registered Donors</span>
              </div>
              <div>
                <span className="block text-4xl font-extrabold text-foreground font-mono">{stats.total_units}</span>
                <span className="mt-1.5 block text-label-custom text-muted-custom">Available Units</span>
              </div>
              <div className="col-span-2 md:col-span-2 flex flex-col items-center justify-center">
                <span className="text-caption-custom font-bold tracking-wider uppercase flex items-center gap-2">
                  Trusted Partners
                  <span className="h-1.5 w-1.5 bg-success rounded-full animate-ping"></span>
                  <span className="text-[10px] text-success font-extrabold normal-case">Verified Network</span>
                </span>
                <div className="flex gap-6 mt-3 grayscale opacity-60 dark:opacity-40 hover:opacity-100 hover:grayscale-0 transition-all duration-300">
                  <span className="font-extrabold text-foreground tracking-wider text-sm">Ruby Hall Clinic</span>
                  <span className="font-extrabold text-foreground tracking-wider text-sm">KEM Hospital</span>
                  <span className="font-extrabold text-foreground tracking-wider text-sm">Sassoon Bank</span>
                </div>
                {/* Government Compliance Signals */}
                <div className="mt-3 flex gap-3 text-[9px] text-muted-custom font-medium uppercase tracking-widest">
                  <span>• NDHM Integrated</span>
                  <span>• CDSCO Standardized</span>
                  <span>• Digital India Initiative</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Key Features - 80px vertical rhythm (py-20) with Card Variants */}
      <section className="py-20 bg-transparent border-b border-border-custom/50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-h1 text-foreground sm:text-4xl tracking-tight font-extrabold">
              Engineered for Speed, Built for Safety
            </h2>
            <p className="mt-4 text-body-custom text-muted-custom mx-auto">
              RaktSeva bridges the gap between voluntary donors and critical transfusion requirements.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 items-stretch">
            {/* Card 1: Interactive Card */}
            <Card variant="interactive" className="bg-background flex flex-col gap-4 animate-slide-up anim-delay-100 opacity-0 justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center transition-transform duration-300 hover:rotate-6">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-foreground">Donor Management</h3>
                <p className="text-muted-custom text-sm leading-relaxed">
                  Check eligibility, complete medical pre-screening questionnaires, and instantly download digital donation certificates.
                </p>
              </div>
            </Card>

            {/* Card 2: Featured Card (Highlighting central core feature) */}
            <Card variant="featured" className="bg-background flex flex-col gap-4 animate-slide-up anim-delay-200 opacity-0 justify-between">
              <div className="space-y-4 pt-2">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center transition-transform duration-300 hover:rotate-6">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                  Real-time Inventory
                  <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-primary text-white">Core</span>
                </h3>
                <p className="text-muted-custom text-sm leading-relaxed">
                  Query blood bank storage counts instantly. Dynamic compatibility maps ensure match results display accurate cross-group options.
                </p>
              </div>
            </Card>

            {/* Card 3: Interactive Card */}
            <Card variant="interactive" className="bg-background flex flex-col gap-4 animate-slide-up anim-delay-300 opacity-0 justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center transition-transform duration-300 hover:rotate-6">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-foreground">Emergency Routing</h3>
                <p className="text-muted-custom text-sm leading-relaxed">
                  Critical hospitals can request urgent stock directly, alerting nearby eligible donors automatically for direct routing options.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works - Standard Spacing */}
      <section className="py-20 bg-transparent border-b border-border-custom/50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-h1 text-foreground tracking-tight font-extrabold">How It Works</h2>
            <p className="mt-4 text-body-custom text-muted-custom mx-auto">Three easy steps to start saving lives today.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center animate-slide-up anim-delay-100 opacity-0">
              <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md shadow-primary/20 font-mono">1</div>
              <h4 className="text-lg font-bold text-foreground mb-2">Register & Onboard</h4>
              <p className="text-sm text-muted-custom max-w-xs">Complete a 2-minute pre-registration form with contact details and blood type.</p>
            </div>
            <div className="flex flex-col items-center animate-slide-up anim-delay-200 opacity-0">
              <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md shadow-primary/20 font-mono">2</div>
              <h4 className="text-lg font-bold text-foreground mb-2">Evaluate Eligibility</h4>
              <p className="text-sm text-muted-custom max-w-xs">Answer standard medical history questions to confirm physical donation safety.</p>
            </div>
            <div className="flex flex-col items-center animate-slide-up anim-delay-300 opacity-0">
              <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center text-lg mb-4 shadow-md shadow-primary/20 font-mono">3</div>
              <h4 className="text-lg font-bold text-foreground mb-2">Donate & Track</h4>
              <p className="text-sm text-muted-custom max-w-xs">Discover active local camps, book slots, and access your digital certificate.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Camps - Spacing standard layout with Cards */}
      <section className="py-20 bg-transparent border-b border-border-custom/50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <h2 className="text-h1 text-foreground sm:text-4xl tracking-tight font-extrabold">Featured Donation Camps</h2>
              <p className="mt-4 text-body-custom text-muted-custom mx-auto lg:mx-0">Join upcoming events happening around Maharashtra.</p>
            </div>
            <Link
              href="/camps"
              className="mt-4 md:mt-0 inline-flex items-center text-primary font-semibold hover:text-primary-hover gap-1 transition-colors group"
            >
              View all camps
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse bg-background h-44 rounded-xl"></div>
              ))}
            </div>
          ) : camps.length === 0 ? (
            <div className="text-center py-8 text-muted-custom">No active camps scheduled.</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {camps.map((camp, idx) => (
                <Card
                  key={camp.id}
                  variant="interactive"
                  className="animate-scale-in opacity-0 flex flex-col justify-between"
                  style={{ animationDelay: `${idx * 100 + 100}ms` }}
                >
                  <div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary mb-4 font-mono">
                      {camp.date}
                    </span>
                    <h3 className="text-xl font-bold text-foreground">{camp.name}</h3>
                    <p className="text-muted-custom text-xs font-medium mt-1.5">{camp.location}</p>
                  </div>
                  <div className="mt-6 flex justify-between items-center border-t border-border-custom/50 pt-4">
                    <span className="text-xs text-muted-custom font-medium">
                      Slots filled: <span className="font-extrabold text-foreground font-mono">{camp.registered}/{camp.slots}</span>
                    </span>
                    <Link href="/camps">
                      <Button variant="primary" size="sm" className="shadow-sm">
                        Book Slot
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-transparent py-20 border-t border-border-custom text-center transition-colors duration-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-5">
          <h2 className="text-h1 text-foreground sm:text-4xl font-extrabold tracking-tight">Ready to Make an Impact?</h2>
          <p className="text-body-custom text-muted-custom max-w-2xl mx-auto">
            Your single donation can save up to three lives. Sign up now to join our network and track availability.
          </p>
          <div className="mt-4">
            <Link href="/signup">
              <Button variant="primary" size="lg">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
