// Script para obtener la estructura jerárquica del backend
const API_URL = "http://localhost:8000/api";

async function fetchData() {
  try {
    // 1. Obtener empresas
    const enterprisesRes = await fetch(`${API_URL}/enterprises`);
    const enterprises = await enterprisesRes.json();

    console.log("=== EMPRESAS ===");
    console.log(JSON.stringify(enterprises.data || enterprises, null, 2));

    // 2. Para cada empresa, obtener su jerarquía
    for (const enterprise of enterprises.data || enterprises) {
      console.log(
        `\n=== JERARQUÍA DE ${enterprise.name} (ID: ${enterprise.id}) ===`
      );
      const hierarchyRes = await fetch(
        `${API_URL}/enterprises/${enterprise.id}/hierarchy`
      );
      const hierarchy = await hierarchyRes.json();
      console.log(JSON.stringify(hierarchy.data || hierarchy, null, 2));
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

fetchData();
