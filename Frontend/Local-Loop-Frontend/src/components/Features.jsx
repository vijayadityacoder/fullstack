import React from "react";
import {
  FiCheckCircle,
  FiDollarSign,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";

const features = [
  {
    icon: FiCheckCircle,
    title: "Verified community profiles",
    description: "Borrow confidently from neighbours with verified badges.",
    accent: "from-emerald-100 to-emerald-200",
  },
  {
    icon: FiDollarSign,
    title: "Save money instantly",
    description: "Borrow rarely used items instead of buying new ones.",
    accent: "from-sky-100 to-sky-200",
  },
  {
    icon: FiRefreshCw,
    title: "Encourage reuse",
    description: "Reduce waste by keeping products in active circulation.",
    accent: "from-amber-100 to-orange-200",
  },
  {
    icon: FiShield,
    title: "Secure chat & requests",
    description: "Built-in messaging keeps every interaction safe and easy.",
    accent: "from-indigo-100 to-purple-200",
  },
];

const Features = () => {
  return (
    <section className="bg-gradient-to-br from-slate-800 to-slate-900 text-white py-20">
      <div className="page-shell">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Choose LocalLoop?</h2>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Built with security, community, and sustainability in mind.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map(({ icon: Icon, title, description }, idx) => {
            const colors = [
              "from-emerald-500 to-emerald-600",
              "from-blue-500 to-blue-600",
              "from-amber-500 to-orange-500",
              "from-purple-500 to-indigo-600",
            ];

            return (
              <div key={title} className="text-center">
                <div
                  className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-br ${colors[idx]} rounded-xl flex items-center justify-center shadow-lg`}
                >
                  <Icon className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold mb-3">{title}</h3>

                <p className="text-slate-300 leading-relaxed">{description}</p>
              </div>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 pt-16 border-t border-slate-800">
          <h3 className="text-2xl font-bold mb-4">Ready to start sharing?</h3>

          <p className="text-slate-300 mb-8 max-w-lg mx-auto">
            Join thousands of neighbors who are already saving money and
            building stronger communities.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-8 py-3 rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg">
              Get Started Today
            </button>
            <button className="border border-slate-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
