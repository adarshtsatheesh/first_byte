export const CLASSES=['BCA A','BCA B','BCA C','BCA D','BSC CS','BSC IT','BSC AI'];
// Round 1: 5 MCQs (a = index of correct option)
export const MCQ=[
{q:'What is the output?\n\nint x = 7;\nprintf("%d", x % 3 * 2 + 1);',o:['2','3','4','5'],a:1},
{q:'What is the output?\n\nint a[5] = {1, 2, 3};\nprintf("%d", a[4]);',o:['Garbage value','0','3','Compile error'],a:1},
{q:'Which header file declares malloc() and free()?',o:['<string.h>','<memory.h>','<stdlib.h>','<stdio.h>'],a:2},
{q:'What is the output?\n\nchar *s = "CODE";\nprintf("%c", *(s + 2));',o:['C','O','D','E'],a:2},
{q:'What is the output?\n\nint i;\nfor (i = 0; i < 3; i++);\nprintf("%d", i);',o:['0','2','3','Nothing is printed'],a:2}];
// Round 2: pool of 10. tests = [stdin, expected stdout]; first 2 are shown to players, the rest are hidden.
export const CODING=[
{title:'Reverse the Line',desc:'Read one line of text (may contain spaces) and print it reversed.\n\nHint: use fgets().',tests:[['hello','olleh'],['C Language','egaugnaL C'],['a','a'],['racecar level','level racecar']]},
{title:'Palindrome Number',desc:'Read an integer n. Print YES if it reads the same forwards and backwards, otherwise NO.',tests:[['121','YES'],['123','NO'],['1221','YES'],['10','NO']]},
{title:'Armstrong Number',desc:'Read an integer n. Print YES if the sum of its digits, each raised to the power of the number of digits, equals n. Otherwise print NO.\n\nExample: 153 = 1³ + 5³ + 3³',tests:[['153','YES'],['123','NO'],['9474','YES'],['100','NO']]},
{title:'Second Largest',desc:'Read n, then n integers. Print the second largest DISTINCT value. (Input always has one.)',tests:[['5\n10 20 4 45 99','45'],['6\n7 7 7 3 3 1','3'],['4\n-5 -1 -9 -1','-5'],['3\n1 2 2','1']]},
{title:'Primes in a Range',desc:'Read two integers a and b. Print all prime numbers from a to b (inclusive), separated by single spaces.',tests:[['10 20','11 13 17 19'],['1 10','2 3 5 7'],['20 30','23 29'],['2 2','2']]},
{title:'Matrix Transpose',desc:'Read r and c, then an r x c matrix. Print its transpose, one row per line, values separated by single spaces.',tests:[['2 3\n1 2 3\n4 5 6','1 4\n2 5\n3 6'],['1 3\n7 8 9','7\n8\n9'],['2 2\n1 2\n3 4','1 3\n2 4'],['3 1\n1\n2\n3','1 2 3']]},
{title:'Vowels and Consonants',desc:'Read one line of text. Print the number of vowels and the number of consonants (letters only, case-insensitive) as: V C',tests:[['Hello World','3 7'],['Programming','3 8'],['AEIOU xyz','5 3'],['xyz','0 3']]},
{title:'Fibonacci Series',desc:'Read n. Print the first n Fibonacci numbers (starting 0 1 1 2 ...) separated by single spaces.',tests:[['5','0 1 1 2 3'],['1','0'],['10','0 1 1 2 3 5 8 13 21 34'],['2','0 1']]},
{title:'GCD and LCM',desc:'Read two positive integers a and b. Print their GCD and LCM separated by a space.',tests:[['12 18','6 36'],['7 13','1 91'],['100 75','25 300'],['9 9','9 9']]},
{title:'Decimal to Binary',desc:'Read a non-negative integer n. Print its binary representation (no leading zeros; print 0 for 0).',tests:[['10','1010'],['0','0'],['255','11111111'],['37','100101']]}];
