import { LuChevronDown } from "react-icons/lu";

/**
 * 사이드바의 펼침 메뉴.
 * activeItem: 지금 URL에 해당하는 하위 항목 이름(없으면 null). 선택 표시는 URL 기준으로 한다.
 */
export default function MenuItem({
  title,
  icon: Icon,
  items,
  isOpen,
  isActive,
  activeItem,
  onClick,
  onItemClick,
}) {
  return (
    <div className="my-0.5">
      <button
        type="button"
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-[15px] transition-colors duration-200 ${
          isActive
            ? "bg-indigo-50 text-indigo-600"
            : "text-gray-700 hover:bg-gray-100"
        }`}
        onClick={onClick}
      >
        {Icon && <Icon size={19} className="shrink-0" />}
        <span className="flex-1 text-left">{title}</span>
        <LuChevronDown
          className={`shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
          size={16}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "mt-1 max-h-96" : "max-h-0"
        }`}
      >
        <div className="ml-[22px] border-l border-gray-200 pl-3">
          {items.map((item, index) => (
            <button
              type="button"
              key={item}
              className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition-colors duration-200 ${
                activeItem === item
                  ? "bg-indigo-50 font-bold text-indigo-600"
                  : "font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              }`}
              onClick={() => onItemClick?.(index)}
            >
              {item === "ALL" ? "전체" : item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
