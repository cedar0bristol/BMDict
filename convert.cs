using System.IO;

var f1 = File.ReadAllText("edict2", System.Text.Encoding.JPEUC);
Console.WriteLine($"length is {f1.Length}");
File.WriteAllText("edictU8", f1);