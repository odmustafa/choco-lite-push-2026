"use client";

import { UserProfile } from "@clerk/nextjs";

export default function ProfileAccountPage() {
  return (
    <main id="main-content">
      <div className="container mx-auto px-4 py-8">
        <section className="hero-section mb-8">
          <div className="hero-content">
            <h1 className="hero-title">Account Settings</h1>
            <p className="hero-subtitle">Manage your sign-in, security, and profile details</p>
          </div>
        </section>

        <div className="bg-gray-900/70 border-2 border-gray-700 rounded-lg p-4 md:p-6">
          <UserProfile
            routing="path"
            path="/profile/account"
            appearance={{
              variables: {
                colorPrimary: "#ff2ebd",
                colorBackground: "#0b0b0f",
                colorInputBackground: "#151520",
                colorText: "#ffffff",
                colorTextSecondary: "#a1a1aa",
                borderRadius: "0px",
                fontSize: "16px",
              },
              elements: {
                card: "!bg-gray-900/80 !border-2 !border-gray-700",
                navbar: "!bg-transparent",
                header: "!text-white",
                formButtonPrimary: "!bg-pink-600 hover:!bg-pink-700 !text-white !border-2 !border-pink-500",
                profileSection: "!bg-transparent",
                formFieldInput: "!bg-gray-800 !border-gray-600 !text-white",
              },
            }}
          />
        </div>
      </div>
    </main>
  );
}

