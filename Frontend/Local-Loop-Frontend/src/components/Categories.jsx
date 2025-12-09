import React from "react";
import {
  LuHammer,
  LuBookOpen,
  LuSmartphone,
  LuSofa,
  LuCupSoda,
  LuTrophy,
} from "react-icons/lu";

const items = [
  { name: "Tools", icon: LuHammer, description: "Hardware & equipment" },
  { name: "Books", icon: LuBookOpen, description: "Study & literature" },
  { name: "Gadgets", icon: LuSmartphone, description: "Electronics & tech" },
  { name: "Furniture", icon: LuSofa, description: "Home & living" },
  { name: "Kitchen", icon: LuCupSoda, description: "Cooking & dining" },
  { name: "Sports", icon: LuTrophy, description: "Fitness & outdoor" },
];

const Categories = () => {
  return (
    <section className="bg-white py-20">
      <div className="page-shell">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Popular Categories
          </h2>
          <p className="text-xl text-slate-600">
            Browse items by category to find exactly what you need.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {items.map(({ name, icon: Icon, description }) => (
            <div
              key={name}
              className="group cursor-pointer bg-slate-50 hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 border border-slate-200 hover:border-blue-200 rounded-xl p-6 text-center transition-all duration-200"
            >
              <div className="w-12 h-12 mx-auto mb-4 bg-slate-200 group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-indigo-600 rounded-lg flex items-center justify-center transition-all duration-200">
                <Icon className="w-6 h-6 text-slate-600 group-hover:text-white" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">
                {name}
              </h3>
              <p className="text-sm text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
