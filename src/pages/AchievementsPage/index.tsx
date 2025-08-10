// import { useSelector } from "react-redux";
// import { RootState } from "@app/store";
// import { AchievementCard } from "@widgets/AchievementCard";

// export function AchievementsPage() {
//   const achievements = useSelector(
//     (state: RootState) => state.achievements.items
//   );

//   const categories = Array.from(new Set(achievements.map((a) => a.category)));

//   return (
//     <div>
//       <h1>Достижения</h1>
//       {categories.map((cat) => (
//         <section key={cat}>
//           <h2>{cat}</h2>
//           <div className="cards">
//             {achievements
//               .filter((a) => a.category === cat)
//               .map((a) => (
//                 <AchievementCard key={a.id} achievement={a} />
//               ))}
//           </div>
//         </section>
//       ))}
//     </div>
//   );
// }
