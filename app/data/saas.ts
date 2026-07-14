export const saasData = {
    title: "T-J Technologies Limited",
    description: "Modern web architectures, real estate, and infrastructure solutions.",
    hero: {
      title: "Build the Future of Web Infrastructure",
      description: "Empowering businesses with high-performance Next.js, Nuxt 3, and full-stack enterprise solutions.",
      links: [
        { label: "Get Started", to: "/contact", color: "primary", size: "lg" },
        { label: "View Services", to: "#features", color: "neutral", size: "lg", variant: "outline" }
      ]
    },
    sections: [
      {
        id: "edges-africa",
        title: "Enterprise Learning Management",
        description: "Custom architectures like Edges Africa, built for seamless education delivery and live telemetry tracking.",
        orientation: "horizontal",
        features: [
          { title: "Live Telemetry", description: "Real-time dashboard tracking and analytics.", icon: "lucide:activity" },
          { title: "Secure Backend", description: "Scalable and secure database architecture.", icon: "lucide:shield-check" }
        ]
      }
    ],
    features: {
      title: "Core Engineering Capabilities",
      description: "Everything you need to scale your digital presence flawlessly.",
      items: [
        { title: "Modern Stack", description: "Vue, Nuxt, React, and TypeScript ecosystems.", icon: "lucide:code" },
        { title: "Fast Deployment", description: "Optimized delivery and CI/CD pipelines.", icon: "lucide:rocket" },
        { title: "Responsive UI", description: "Perfect rendering across all device endpoints.", icon: "lucide:smartphone" }
      ]
    },
    testimonials: {
      headline: "Client Success",
      title: "Trusted by Industry Leaders",
      description: "See how our engineering solutions have helped businesses scale.",
      items: [
        {
          quote: "The most disciplined and technically proficient engineering team we have ever worked with. The system architecture handoff was seamless.",
          user: { 
            name: "Sarah Chen", 
            description: "Product Director", 
            to: "/", 
            target: "_self", 
            avatar: { src: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=40&h=40&q=80" } 
          }
        }
      ]
    },
    cta: {
      title: "Ready to upgrade your infrastructure?",
      description: "Get in touch today to discuss your next big idea.",
      links: [
        { label: "Contact Us", to: "/contact", color: "primary", size: "lg" }
      ]
    }
  }