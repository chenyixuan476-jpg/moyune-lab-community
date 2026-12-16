import { equivalentResistance } from "./physics/circuit.ts";
import { balanceReadingMg } from "./chemistry/balance.ts";
function check(ok: boolean, label: string): void { if (!ok) throw new Error(label); }
check(equivalentResistance([10,20],"series") === 30,"series");
check(equivalentResistance([10,10],"parallel") === 5,"parallel");
check(equivalentResistance([],"series") === null,"empty");
check(equivalentResistance([0],"parallel") === null,"zero resistance");
check(balanceReadingMg("1500","250") === "1250","tare");
check(balanceReadingMg("2.5") === "2","half even down");
check(balanceReadingMg("3.5") === "4","half even up");
check(balanceReadingMg("abc") === null,"invalid mass");
