// =========================================================================
// CORE.JS: Constants, State, Namespace Storage, Toast, Backup & Helpers
// =========================================================================
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const RBSE_SUBJECTS = {
  "001": "हिंदी अनिवार्य (Hindi Comp.)", "002": "अंग्रेज़ी अनिवार्य (English Comp.)",
  "007": "विज्ञान (Science)", "008": "सामाजिक विज्ञान (Social Science)", "009": "गणित (Mathematics)",
  "071": "तृतीय भाषा - संस्कृत (Sanskrit)", "072": "तृतीय भाषा - उर्दू (Urdu)",
  "073": "तृतीय भाषा - गुजराती (Gujarati)", "074": "तृतीय भाषा - सिंधी (Sindhi)", "075": "तृतीय भाषा - पंजाबी (Punjabi)",
  "010": "अर्थशास्त्र (Economics)", "011": "राजनीति विज्ञान (Political Science)",
  "012": "इतिहास (History - 012)", "013": "इतिहास (History - 013)", "014": "भूगोल (Geography)",
  "015": "गणित (12th Mathematics)", "020": "अंग्रेज़ी साहित्य (English Lit.)", "021": "हिंदी साहित्य (Hindi Lit.)",
  "029": "समाजशास्त्र (Sociology)", "030": "लेखाशास्त्र (Accountancy)", "031": "व्यवसाय अध्ययन (Business Studies)",
  "039": "कृषि विज्ञान (Agriculture)", "040": "भौतिक विज्ञान (Physics)", "041": "रसायन विज्ञान (Chemistry)",
  "042": "जीव विज्ञान (Biology)", "078": "कंप्यूटर / सूचना प्रौद्योगिकी",
  "079": "राजस्थान का स्वतंत्रता आंदोलन / जीवन कौशल",
  "101": "वोकेशनल - IT / ITeS (101)", "109": "वोकेशनल - ब्यूटी / हेल्थकेयर / अन्य (109)"
};

const SCHOOL_PALETTE = [
  { bg: '#eef2ff', border: '#6366f1', dot: '#4f46e5' },
  { bg: '#ecfdf5', border: '#10b981', dot: '#059669' },
  { bg: '#fffbeb', border: '#f59e0b', dot: '#d97706' },
  { bg: '#fdf2f8', border: '#ec4899', dot: '#db2777' },
  { bg: '#f0f9ff', border: '#0ea5e9', dot: '#0284c7' },
  { bg: '#f5f3ff', border: '#8b5cf6', dot: '#7c3aed' },
  { bg: '#fff7ed', border: '#f97316', dot: '#ea580c' },
  { bg: '#f0fdfa', border: '#14b8a6', dot: '#0d9488' }
];


const DEFAULT_RBSE_LOGO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCADaAQQDASIAAhEBAxEB/8QAHQAAAgICAwEAAAAAAAAAAAAAAAcGCAUJAQMEAv/EAEgQAAEDAwMDAwIDBgQDBQUJAAECAwQFBhEABxIIITETIkEUUTJhcQkVFiNCgSQzUpEXQ2IYNFOCoSVjcrHhJkRGc5Wi0tTw/8QAHAEAAQUBAQEAAAAAAAAAAAAAAAECAwQGBQcI/8QANBEAAQMCBQIEBQMDBQAAAAAAAQACAwQRBRIhMUETUQYiYXEUMoGRsSOh0RbB8AdCUnLh/9oADAMBAAIRAxEAPwDano0aNCEaNGjQhGjRo0IRo0aNCEaNGjQhGjRpb7vdROzOxUFMzc+/KdR3HUFbEMqLst/A/wCWw2C4ftnGMnuRoQmRrjI8Z1rrvL9qtWLwq67S6bNnJlVqC2ZDrcqurCFOIbbKipqM0olRHnCljOMY76rFWeqTrq3krC6NEue7Y70lQaMGjQDTGW+xBStQSkpHuIUVLx4z4GJBE4pwbdbqJ9Tp1KY+qqc+PEZGcuPupbT4J8qIHgE/21G0bv7TuAFvc601BQyCK3GOf/361Hzum3cW4656VP3PpFy1unpY/iCBVKq6uRDnFpJVgKCvUQQoBK8A41JW9qduttIaqVu7eNOZrFwLTEiCmNc0UpAPL6h3PuKcgJJIAAPb76kEB7pNFtNO7O1g87lWr/8ArMb/APnr0U/cnbyrvqjUm/LdmvIR6im49VYcUE5A5EJWTjJHf8xrV/Tunq0oaFVatbt2+xQ0gul6C8jkUfcclEAn+/6HXMzZFm9YyLu2OuSNMpjw4qgS3gh+KpPtIJIPY4yAoD8WkMNglADhcLa7FlxZrCJUOQ2+y5+FxpYWlXfHYjse413a1PQNqd2Ns4syuUK75X8SQWkSFUejVBxL7cVROXcNkdwrwlI75J157J68+pe0KnBt2JON1lLgYRTKzTlvSlnJ9nqp4vFRz+JROMD7d29Jx2SELbTo1SDar9qps9ca00rde36nZNQC0tLktgz4AOcKKloAcbAPnkg4we/bVxbTvS0b8ozVw2Vc1LrtMe7Il06UiQ0T8jkgkAjPcHuNRkFuhSLNaNGjSIRo0aNCEaNGjQhGjRo0IRo0aNCEaNGjQhGjRo0IRo0aNCEaNGjQhGjRo0IRqKbl7p7f7P2tJvPci6YNCpMUe56S5guK+ENoHucWfhKQSftpb9VHVtt70tWm3U7h5VW4KkFJpNDiuJD8ggd3HCf8tlP9SyD9khR7a1ZX7bvWD1b3zFuy+6DOUzJSlymvPgNUanxnEAj6cBRBCklJPHK1kHJJ09jC9ODSdU2Opb9qbuBez0u09hYzlpUJ7LKazJR/7WloJI5so7iOk/BAUv7EHSPoeytupsRvdLqQum57bn3JVkx4EtSPqpRbLJUpyS2sKWOSvcFeUg9x3GnQJN52VdVsbH7AW9b93v2pR0xq9UqnBC2IUpThKVKlA5aUAVZayojsAM50xqhtBQWWFbldR90x7qk0Zn1A24yWaNTeSk+1iKMlxZUUpCnCoqOBgamAa1GYW0SVtOj2TRLXq9F6VLYui77orkUwH7vlNLjR4Laj7lJkOBtIUMDCWxknuT2A03LQsbqrm0JunX9vfSad7EpUql0huXOIx5MhwJb5f9XAn9dSTcTcK9duLSRd0ex6FT6LDWyn6CsVf6OctkrSlSmWW0+k3xBCikqJAHcfGvddu9kW3bcg3XSbIrFRodSnxafHqslaIcLlIcCG3CTydU1kjK0ox9s5GnefhRk2UOonRttPCnqqtak3PXqg6tTjsqZV1tLWtXdaj6ISe5+6jqZU7py2OgnmjbelLV+JS5JeeUfjJK1nv+usfubeu6lk1eAmKbUVHhxo0+ow2Vc1Lipe4znluPlAjMNp4em4TlxauOO+Bh7Vl39de4G41s1zce6YTVDpsOr0RiK7CZX9PJZcWguKaaUhz3JGCD4+Se+n2eG3ujflTs7G7NrbUn/hjbnjAH0oGR+RzrySOnraNSi7BtZdOdUMerTZ8iK5j7exf/00dNa61Xdqbdvq5Lsr1aqVwU9EiSioSQ4yytLqx/JQEjh2AzknWG3Y3HrdC3DjWhaVUrn16YkV+c22xCVToiX3FNsc1PoKvUeWOKSVJb5YBUnkNMbmLsrSmjsvG30xwaFXGrq223Guq36ygEeq8tuoIdSfKHUuAKWj8io/lrEX631gUUNSLYasy4GozyHn3KXEMSoSGkrCigpeWQAoAg8FE4PYa8FXr13bm7TXhcd82/a9QoNsTarEjzkPSKVUWDF9ipjJBcaS4HAR6ZUASkjJyNTvbDdx7+BrcO8lLnWpWZEFkrl1OMpuDN9qeD6ZAy2ha04UULKSCr5057XAX3SkEKtd+7c9N24VYlVp++Z20lxy1KeqtArVPUktuq7uKbbUE5GcnLSilXnAJ1E65Cv/AKXHbZ3Y2A3Drzdv3BTm3zW2U+nHkSAtWUPxu7fBQSCgOAk4V3B1cq/69tVd096w7vs+bc8OIIyZ86NSVTYVMVIP8jnIbPJClAhQU3niCFKwNQ+Ts7ufsvSZ0HZZcK8LVWXHHrKuQeqprkcqTEkn8QURn03BgnuDnTQ+5AePontcCFNemX9qlaN7SYVnb/U+HadVdSltuvR3CabIc8D1UnKopURnJKkd/KRq/MSXFnRmZsKQ1IjyG0utOtLC0OIUMpUlQ7EEEEEdjrTdPs7/ALSu0NdpVn2Bb1m31aVfVJl2zDhpiLejlriEuFYSVKJKsKV7eScfIOvL0w9Vm+/SNUV0K9LWuip7exXQipUeoRXUOU0qOOcR132Nnmf8sq9NfwQSDqN8X/FKbcLdBo1Edrd17C3ns+JfO3NxR6vSZXt5tHC2XQAVMuoPdtxORlKu4/Qg6l2oEiNGjRoQjRo0aEI0aNGhCNGjRoQjRo0aEI0aNGhCNGjRoQjVfusHqztnpgscPD0ajeNbQ6zQaTyBy4EK/wAQ+nkFCOhQHIjuokJHyQ0d3N0bX2X25ru5l4yVNUuhRS+4lHdx5ZIS2y2Pla1lKE/GVDOBk6081GyN9OtLcqVvNcf0VJo1bfU0mpPTWxHpsRgkCKy3y5qU2nOQcArUVE+7UsUec67JQvFR+nbfHqDupe6G7VejRabcYbqlQuGXUGXHHo6h2DDSVYQAkEJSeKUAYx2xpwnb2s757hMt7b3ZW7d2rtmlx6AufTZrjbdacYyFIigEBaUhXpqexjscZONd1T2ctPfe/Lbs62XlL272upYotWqUdwFNTkkpUILSx7XOI9zq+4T6hAOdWgf/AIYsS3W1lmPTKLTm24sdhlo4SnPBtlltIypRJ4pQnJJOe3c6ne4N0aNU8npi25WLtiz7N20tNNIoUGBQ6HTm1PuqUsIQlI/G886o5Uon8TiySTrrum0bf3i26mUGS68qkXDFQW5Co5S4hPMLbdQ25xKVAp5JJ+cHSX3zq+49w1KXApFcpdCq9oU1N1C2as6yI8mMtK0NJVy/7zMHErAT/KaWEpwpRzpldN7dRqFBfuenXzX69a9XYaXGiXRyXVqXVEKKZrDjiwCpvIBCSBgnA0j4i0BxKgtlF0ubNseLPcvjYXcaIK1fNOZE+lVapSXAu4aUFBUcKdPIoQlSUtPobx2PfPfXXb1iybxs66dnlWU9QVX0/Nn1OE1CkMwrNlNsNfTpZLiQh5Lkhvn/AClccqOBjvp131uPZFm3PHpkehSLov4xlsQKPRo6XqkiO4oFQWs4EZlRCSVOFI+wOsezaW/G4YAvS+0WDSFZCaHamH54Tge16e6OKD9w0gY+504PG5CC7RF9bW7UVGmU6p7wP00zYlHTR3ajOqSqcmUzxHqNuI9RIcbKxz4Kzg6h1rX10uWA6hdO3PiVeqijRrefmpckT5EiEwV+mg+k2UjHMgEZOMDTGofTls1Q5aaiqyYtYqX4l1KuOLqklav9RXIKhn9ANQTeC7qtDuNzb60JbdCp0BhlM80tpDDrzzg5+iHEAFtCUFGQnBJV3OO2qOIYjFh0BllJIVvD6GTEpxBFv37L3Wvvj06WnQIVt21WXqbSKcz6EZlNEnhppsKyQFFo/JJJz5OumrV7pV3ZqCZlSvS3H6kuIunF1VUcp770ZRyWHASj1GwcK4KBGRqOWfujftkUtu36MqkyKZG5qajzmnlLTyVlQ9VLngnJ7gnJ066BEtjdG1ItUuiy7fkuP823478JqQhKknGElaORBBB79++quHY5SYkbU5N7K3ieC1OFeeUeUnQ9/wCFAZfTxSZWzNI2cs64v/suipMyapLfX9Q9UIgf9d1kLR7QXF4SScgJ++sB1EXBUo09VOXUqjb1PocU1KFCbdebg3clTRSYQWwgrafZWlPBtYUleRlJGdTmZ0xWDFkLn7ezrg2/qSvcH7cqC2WCf+uMsqaWPyIGvI7cO/e1eP4to8fcm3WyFO1Ogs/SViOgDu47CP8ALfwPJbIP5HXYa6xBC4+a+6+titorY24tGnVWi0yswZ9cp7MupioPqS68+57yp1lOGkOp5enltIASOIGNMdyOUp4OKGM45KOEkk9vP3+NRXaWp2ReCa9fdmXxIuL9/TG3Kgh5ZQKc402EBkxT7oysD3A91K76xO6NbuKr3XG2yom3X8VUYU8VO7GfYXUwXVqbjsxgtxsestxBVz5ZQkEgE6aWlzySktc2uurdPY6k7grauGmVWVa96QGyinXJTVenJa7dm3gP89o9gUr7jPb41X5u19yN0bavnps31vCQi/hKj1e15k10CHPjNJPFUfiAFt8uQWACsBWSMpxpvWvfV57LU63KP1AVOnM0245DkalzVzvVl0heVenEnOf/AHlIb4pMpA9qhhfbCtT7eHZu294bTVbtbCospo/U0qqxSBIpsr+l1lQ7gf6kj8Q+fB1IRltfbuj5SVRjYq7OofoX3DVdNxWJX2bTddbiXFAOPo6g0cpQtl05bL6TlTZGCrBScBRxuI223Hs/dqyqXuBYlYbqdFq7Pqx30DBBBKVIWk90LSoFKknuCCNawo+1F47i7O3P08XVXnXNz7RrYrsb94zVuJq0XjiOtlbhJUypBWkEfgXjl5zrE9GO+V99IG5Tlj7x0Cu0SwromJhyjUIzjbNLqGcIlt5ykoUPa6Ef08HCcJwUmhDxmbv2U9w4XC286NfDTrbzaXWlpWhYCkqScgg+CD8jX3qikRo0aNCEaNGjQhGjRo0IRo0aNCEaNGjQhGuPHfXOl11CbrxNkdnLp3Lk+mp2jwVKhtL8PS14Qw2cfBcUgH8snQha+/2j27N3b1brR+njbGmVOtU+zXWpFVYpbK3VSKqtJ4oWU9uLKFpHuwAtas/hGozWNlZtvbHWZ03SXYrm4N43AmrvtId9QUtge6Q8pQxltDSUpJ7c1EgaifRPS7rvHfmbe0yU9JiJjT3rknLdUEvrlA8m1qyAVLWorx3wE57ADT56QdsIsM3Vu/JfkznbjqcuDQ5Ut5TzopDMhSUr5rJUQtQxk/0IH310XN6Lct9vykkIaFOoFuRbFoUPZ3a6sR7bhUCmJmVOtvx0SDToys4c4KIQuQ6UOLyvslKSrHgar9uBU93jZtFvPdqPVKrTmys2lWrcnfQ1KDLbLjjdVlQAj+ZyYSFKCSeDQPtyrTW3msO2b23eZtOibpu2ZclcoSXa8n65ss1CGysJhsqhuEB5Rc5FWD/lAjBzqTMWxfd6VGl7d7+7eCSinrcqFIvK1JrkWL6rbRThbYIdirW2paOHubUkkDGnNcIxm3UZJPmK922NFuW9I8ZzeS1LQuh6jtxplu3hBitus1Rl5PIOoaWnmw6MJKgDxPIHGQdfFcvi6tz7lqG32ys1FMg06Qpm4709MLahvE++LCBGH5eT73D7Gz9zr43FqM6q1WmdNe0kr9yFNNacr9SieaBRQA220z5xIeAKEA5ITlRxpo2ta1Bsq3YFqWpSmabSaUyGIrXninHc58qUonKlHuo9zqvJJk8x5QDysbt9tjZ+2lKdplq05TLkpRenTpC1OTag6fLkiQr3OLJycH2jPYDUpTlXsJURjGCvI/8ATXAPuKg8tWfjjnH9sawl9XjDsW2ZVxzYxkej6bMeMghCpMhxQS20D8ZJ7n4AJ1TfUMjY6SQ6AXStjdM4RsGp0C9dxV+jWnQ5lx1uQmPAgo9R0+eZ8IbSPlaj7UgeSdVOjms3NVJdVnRlGo1me9LcZCgooW4faj8+KAlOfjjr3XHXrjvSpNVa7asqY4y4Vx4jJKIMLIIPot+CoZ/zF5UfIwNZazIzDUibV35jUZiAwrKlJOVKdSW0EfYZPn7a8zxrHm4tM2niFmDf1XpGE4Q7AYHzy6vNvoozNk2pR5KaNLvOnM1FSDyKnP8ACJWCAGlv+As5+ARnOVDUtoN7XzYyzTYE2N9K04XF0+ZHCmgrsThafegnt3BI+car7uZFQw7JMWbN5tulhTq2VGOoZwFJSVHJOM/nnTYoddgXZbFMuKCmQhKmE01/6gBSi6whKPUKhgKCgQQe5ByDpz7UNLHX0BIPKuWZVu6NWMzTqPdWGsHdOlXrJ/dcyD+6KqUBaGFPpcakDPf0l4BKh8oIzjU69FaTz5OJIIIwoDv+vn/bVW7VrSLZuan1xbbjyILvNxtABUUKSUq4g/PEk41Z6mVKnVuBHqlKmNyYUlPNl9AwFD5/QjwR5B1qPDmNnFISJSM4+5WG8Q4S3DZgYAcjvz2S63A2Ui12sfx/txVRZ9+Rh/Lq8VvLNQA/5E9ke19tXjOAsecnWDtSu2zu9W3bL3XseJSNzLZZS9JpjrjpYltoVyalsKQtP1MXn7+Cs8Ff3OnWonlgqBSe+M4H9/vpfbw7VI3GpUOp0GpKol5244ZVt1tvsuI//wCGvHdbC8cVIPbvnGdatk2Z3Tf9FwQdLhQyp2v/AAHW2KxXqeN0t2L2VIptKalshiEzFSnk6022rkmLDbbOXV91ryB3JGunaPcOiUevubf0+vR6rbapyqTSpDTi1mi1RA5OUZ1TgCy2cKVFdUPejkjOUgaztnVigdQ9kvpvK1BCvW0nn6ZV6WZr8N2n1AowtKX2FB0Rn0gKBGeSVYHjS+rWzG1NmR6dW9/a9S4VQkJbpdtW7a7LrMWnrDmWTFZb/nzZDTivUDzgICgTgZObTSHAsdujdSnqj2Sl7n2Z/EFmvOQ72tdpyTRJsVxTL7iMFTkbmkhQCgMp/wCtKfgkarX1C23X92enHa3c21najX4dv09yFcDLri332JKwlLzrqTlXIOJWlf8ApCkn8Ortbb3LNuKky6dcL7X8S2xPXRq0EduUhGFokBPkJebKXQPgqUPjGq/z7Cr+2XWNb38P3JU6HZm5jkqfLhRXuDD9RZZUp2OtJBSPUPFftAUUlY06B5iNuR+6SN5Bsmz+zM6jDuhtc/tPcVQXIuKwW22WXnnOTk2lrJDDhz3y2R6KvyS2f6tXQ1pmoO79y7E9cM3cC51KZjx7hfplYZQgMtmkPkIBCU4TwQgtvJ+CW/OtyzTrb7SHmnErQsBSVJIIUD4II8g6qVcXTkNtirJFl96NGjVZIjRo0aEI0aNGhCNGjRoQjRo0aEI1QT9rBfq41p2VtfGdWBV571ZmJAwFNRkhttOfn+Y9yx/0fpq/etVPXLdNmXN1nNUbcBqbMtu36dTaPLRT5iUOth0l5w/hOMF5PJHnCchQzjVmkZnlAtdKBdY6syNwK/0nbbC06mq33rprKLaqUGnRGYyKm2+64yh9XppCkrIRlRSQFjOdXLoNEotkWzCocPEel0GnojICQBxZYbwojwPAJ/U6r7wuqd1VWXtTUKNTKXZlj01y4KHFpfIsSG0sqabeWVd+aSrjxxhJye5VnTV6g6rblH2mqrF01BcCm1d+HSHpaJAaMb6h9CfX5EEEIxzKSCFBJB7E6nkAeQz6qs4a2KRNwJt6HdlEujeVhVzW/uW7InVWkLttFQaoy1tlNNajTI4LzckhLafTzhRWpQPY6bW3kWP04dOr1yXlMrjr1Op6qpLg1WeqQ4y+r2tRWyc8ORLaSgEgLJx86i23+2FrVeoRI1pdTVKuKgyp0CoVakU6LAQJj0BRXGEZLCgqK145NhJzgnKdS7fVSb23C2w2hcQHolWrDt01lrlkORKcA4hCj9lPqT2+cY+dPfbMGjS26c47DusrshZ1Qsex5Nz35Jjouq6HlXFdE51SUhD7oylnkfalthri2O+BhR8nU3ty67Vu6M/UbZrcSqR47xYcdYcKkpc847gdvscYPfGkdvheDV3XGq0oTpdpdCc51ABWWpNT+GyB2WlkeQcjmoZyU6hkKqV2iy1TKFX51Lk8AhTsRwZWnPZK0KBSsZ+CO2vNcU8aQUVeactuOT2WvofCslXTddzrF2oHp6q3EydGpsZc+oSW4sZsZW/JeSy0kfmpRA/9dVq3S3Ca3FuNhqhyS/btFyqE+MpROmkEOSBnuW0JPFBx3UVqHbGofNjCrTv3lc0qVW5ywVKkVN4yTkdxxSr2JGfhKRrtR2Q0tWFFOfHn9PPxrL4541biEJpqVpAdueV3sG8NNw+RtRO67ht2BXbl3ARx8+PvgeM6ztpyH2UVUIQXcwHHQkf6mylSR4+4xg/lrANcse1Sk+4579/Hk6ytKZRPi1mkSMcJtMkhWclI4o5jlgg/0+B5+dZbD52PqGB2xuP2WhrQHQuBSh3Wqa5dWMSQ6tDrSlf4MupIbGPPFOcZ8+fjtjU/sRowtsLShonO1BD0Jc8OqUnCC66SWUgd/YU4Ofk6U19KgxH1NxFfUR0HmmUW+IOQrkjiTyAGM/203LYjMU2xbOgssqZSmgRnVoWgJWVulTi1KCewKic/pjWxxKeODA2sZpq3+VG+mbHNH63XvU8rlnJUQcq9v/pjzqcbWX1TrHi3FMrMtbdNZifWLaQnK1vhYQEto8c1lSUgfJ7n76hKWHXltJQgEnKklSscsfA+5+NcSqA6pDT8iKhYaIfCn0H+WoDt5/q7/nrL4RWVNHMK6JhcB22KjxGGCrj+HkcBsmBE39u+oii01NuxKbLcktpqsx5YebU2XAkNsNg9lFJ96z2Sc8c+dPgFrmtsLC1NnKvcOSc+CU+QD98AHVPVKdadC2X1Muk5Q40rDiVA5BTy8HPfP31krJuJVhXJ/EsWO9MdcSU1Aqd5SZiCf5nJ1Z9y84I5HH6a1WE+N5BJau3c622wWcxbwtGWZ6LygC9u5TB3hKdn9y7f6hKakt0ic6zbN7tpBKXYTqgmLNUPHJl3CSo/0q1m9w7Qolu1u7Nzr/colSsyXTGBU0PxX3KnCbZQEtMwHW1AISt0pc9vFfM5ydTG6reo26W3tUtacCqBddKcjK5pHNKXm8oUcdgQooVkHyNLnaSXM3b6WUUC4JNNRVYsCVa1WeqrKnY6ZMJforW6lK0nHFCFcgoEH3a9dppxPGCDovPHNLB6g2S/2GumybAvmi2DRbfXHqdyINMqq59SDddElpT77a6hTyVe9tGG1yiocy4jjkZ0yuq6y5917NVOp0J12NX7SdauSkSmVFLjDsY5c4q8glsq/XAB0ldwZVtUyzpjtz9ZFKuW56TT2XokWkU2Cl2e/EUHWWpD7KHJDiSW8ZKwOwz86t/TplOu6jRakEIdhV+Ch9SScoU1JaBKf0ws6tSERvDgkc7RUK6j6q3cPTtt9uBuXbFDql9Xm2pMesxY64y40FKCoc/TXh5xQI8jiOR7DGr/AHQxug9ur0z2hVp75dqdHjqoFRUe5L8Q+lyJ+SpsNqz91HVILQosPdDZ269jty4kqlUvZyZJRBu9rgtMFLK3ODDjKvc6ot9sJ/EkpzgjTm/ZRXDyt3cqyIq/qINLrEOpxpSmvTW8JLCmjySSSk/4VJ4/HLHnOipYHRZuQfypmnSyvto0aNc1KjRo0aEI0aNGhCNGjRoQjRo0aELhX4T+mtRO5tmR96+uu+7frNdplFa/iNDTgccUHpbMVllPoxkkYW8tLfcEgDJxnxrbsr8J/TWmPdaj3LcvXPd9HtJh1+oG+/VbU0kn0AhbalOlXhISArJPjx5OrlHfObdk5vKsvthe7e5HVRe89iiTaYxaFsM0Blmcz6MgqVL5uKW2e6M49oySUAZ8jU43uq1Sp0ywmqVQYFckruB2V9BPqTcGO4liE6SpbzoKEhJWFYPkgaj9mXBbFc6s9x27ekR5BYtmlx5rrDiVJXJbkL5jkM5KQtAP56nt+bX0bceu2pLuimU2q0i3JE2U9T50cvNyHXWA20rH4TwOSQrIOdKcrJLuUJdc2I2S52pqVF3PuGnXWemu1aW3BkvFFxQKvTZUiDIaUtCVKQwlLvuUCArPdODgg6h27l31SmdTlbbojvo1SHZFPo8OVxz9EmY+49JfT8cw22AnI/ERpp2D07W5tzuPJvi158eDAWmUlilRaW3HU2H+6mXX0EF5hCuSm21JyjOArAA1HYVHpdR6qNzqNWo7ciPPtO3ZTSFdjhCnUkpPkEK+dUMWMj6WX4Y2cW2F1aoJYoqpssou0cJZxILUKOIsdGW2vCSrkcn5z5USckk+STr6W0VsuPhaSW2nHCcfAGe39x40w9zbIo9pN0qRR1PqRUJDzK0vP8g2Ut80hIx3zg/PbH56gEhoriOJ4OK5NqTgDvgj+kff8tfOFZRz0VeIKk6ki541Ot7r1qnrm1VN1YtrG3onJStg6bJokKoTLlnIfehNvONoiNcULW2FKAOc4BONe9WwVtsQVvu16qjgyp05baHcI5H4yP8A6a7Je/VqtxkxaZRK3J/lBpJWy2wkAJCe/NeR4+2vqqb1WrU6DUokdFSjS5MF5qOhxkEF1TZSBzSSPJ16tIPCbA8NMeYA8rBNqcdLwXF2X2CQjKC4yhxTaAVoCiD+Yz5Gs3bqeEqcpTYdabp8kKaGVFwFvAT/ALqH9tYtCRxCEkZ4pSCPBwnGsjTnmafTKzU1lSW2qc40XUKCeJdUlsAEkDPnHz215FQPMle0Ratu7ZehVBJhsTcmw+qR+4dJqcioSHnKWhviyEGOwkcUEBQCwc8hy8Hl7ftpq28SbJtBxtwOJNuwAHAjBX7D8Z/t/bS53EmW3U7cS9SJMj6hcNbKnS4EeshCiEoz2J4K9wwCMn50y6Els2daUiIqK+wKHCZAYdS4lLiGkhxGUkgKST3B7gq1qcTkkkwMOeCAHtB+gKknkcekCeSs1TalDgxin6ZYWPajic+Pt9s5/wBtZaVUm6WVMqbddRng6FHKeeEk4BPgg9vkY/PUbakVGO26ujzGoktaVIZkLjJe9JX5tq7LSe4KexwTgg6xdDqu7iZktV7XZbU+C4SWY1Ooq2nMFIARzcJ4I7A+FryMcgNQ4bisnwRf8QGOZezSN/2XEq6cOqgwsJB5XuqjgluuOsIWnJ7AnKiP9+2un0crBAAGO5xn+2NdpaBVkqCvgFPkj8/v/wDPU5s/aufcSGqjUlCBAUU8UqBDjyM+E/6R+euDSUtXis+WAeYm5PC6k9bDh8F5ToNl02deO9U1bNCtuqRakwwcqeqNODjjSc9kl1CkJCMdh7SQPvrOdOwept973WZOaYS1Hu1irBoe9pCJ8RK3EjI7oKwc5H66aFNplNoMBNNpMdEaO34SkYzgeT8k/mdLXZwhXUPvjISE8EP2+yo9x/MTDJI7fOCNe9+G6eemp3MqZS82H09l5ZitXDVvLoIw1v7n3WDp28kO3r5nWm7Ytm0KgN1dVBfpcOM41W247ryYqZ7gQ0I4ZcW8ni3nKkK5AnGNMTYR6UNnbagPulbtJakUcqzgkxZDrA7/AKNgaxdw9PUa7pHK4d4d0JEMz2ZzURNZaS0w40v1GSj+Ty/lq7oKiSCB5xqQbQ2NUdudvIVn1SqGoyocqe8uWt0uLe9aW66hS1kDkspUORA851p5nteyzd9Fx7Cyr+/Iodevvf7polVBNKrF5VJVXojykKLbrq4jSltqKQePvbScnA4rPfXz+zHplasfqBv/AG+uSkLh1RFttuyEeshaWlMTEjj7CQrIkDBB8J/PtIWXhG3Q6majaDaTe0SkQ1U4oSFPJZEAkqbGMnDoBI+/HS4/ZSulzqGuZazzW5Zb61OFRUVqM6KSSo91HJOSe+fPfU0gHQePZWWkWIW1fRo0a5SEaNGjQhGjRo0IRr5WtLaStaglKRkknAA++vrVYuo56fde61O21q1Vmfwui2F1qRS47xYbmSRNSyPXUjC3GwjP8vkEknJzpQLmyQmynN2dUVh02e/bthxpd9V9pYaMSjAGKysnH8+Yr+S0AexwVKH+knS/2P303o3hrNMrn7kcgQjWZlMrNLFKUqBCZjKW24tuoK4l13mEEY7HkU+mOJUPDTafBpEFEGlw2IcNjHpsRmktoRj7JSAAfz+fnUo6OH/oWd0rRKFp/dN+TZDYU7yHpS2GJCeKfKE5Wr8ieR851I9ga26ja/MVYnuRg/bWnnrHuq7Nmuta9bmtGsOwJbxptVxGy2260qI3lp5H4XUqLauWcjv9863D61m/tQ7XbtLerbzd+RbcWtU2o09ymS4UxxxMaQ/Ed9ZttxSFZCS28s8RgH0znl3xJSH9W3dTNNipnb1Lta1+pm2a9btMjUhe6FkSpUuCwhKEfVsqYe5hI7AqSsg/coJ1YBTzDZCnnkNhSgEhxYSkqPhPf5P21Tus1+l3bJ24617aqlRah0usRqDcVFmPhxmmMOLMZYj4A4oSp0e3BCgpKu2MaffULbdzXDalHbtG3JNemUq4YVSVDjKQlxxllSiTlRHb8P8AuNOqPKA5OpadtTO2JxsDymO7OiMqCH5MdteMhLjyEKA/QnONJK8QLb6tLLrxfbTDve0p9v8AI4KTJiupkNd/klJVjvpT3lWJlyb23FcN/wDT5NqSINuNSpFBqE9CFwmG/MsrQrioYJGB3/LTK3gpf8Q9Olqbm7fW8mDOsf6G8aLTmTzKI7QHrx0H55MKP64799VWuE7XM7rp4lg5wsRvcc2YDUWsCQCBcehUx3Ws+dckSnVanKW85SBIIi5wFpdSlKlJHyU8f1wTjSdeivR3g060pChgELQUkjGe4P8AvqxtsXFS7utyl3Zb76XafWYjU6MtP/hrSFAfljuP99LzeW3XES4d3R+QbWEQZJ/6+RLSsf8AmUn/AG1434ywVzg6vYSXt49Au14exXpEUj/lSTuS77ctMxzXa4xHXKkIaisd1vOrWriAhse49/nwPOddMm+7Sg1/+FXaqUzlyURCUxnFMNyVp5IZW8BwQ4of0k6815WXIuW5LUmtQ4P0lJqn11QeUQH1NtNq9FtJIypHqK5YyBkfOo27tlctVvz66ViBbybg/iB9pqoh5ue+22EtLSyUBbasgFeVFP2H2ztBR4LLSiaeQg5C4i/+6+gA/t7LUSVNTHJlZtf9kzxgq4lQwoZPY9z+nxpddRsgQdtqG0ovBUyuSeCW1ng4ExMZUj+riop4nwCT99M9ll2TJRHbSlTrvFsDyMqOBkjv5P56rr1Q7j2hWU21bFt1aNU5VvP1BupyG2XG3IzqlpQI45gFSRwUokAjljv21P4EpZKrEDMG3a1pFx3OyKqtjpzHnO519lLr6m0VizKOxGgLiLZZbKDySB6YCfUKEjv3Jxg+NZbYBnG18sNqw3/E8sNBWMJyw0VgAdwSSP8AbVf6pd1LuGPKaS7ES0xISIpabIWpnBA9Qr7FRIGMY+e2nH083tt9SNtX6bXr0otGqIrr8h1qa+tDslsttoaWlISc4wUgDvrYYhgs8OCz08QLnE3tzv8A2UtdVQtZH0nXF777XTFuu6qZaFJNZrSnvScksxWm47XN111xWEpSnIySfPcdtYit7lU23KSzXatbF0tRXW1POKNLKjGSlXHLmF4Rk444JyCDrIbgWzWaq9EhwqNbVWRClrVIh1ppRQ4eGG3ELAPEpJycp7jt21HqPtbPptJtG151TYl0e33HZ01rCh9VJ5lTCAk+GW1qJAJ/pTrCUdNhDaUPrSDJclwuQbAbWHOihdPM+QmM+VOnZ6jQrunN1WoxZLcZiMmW3GkN+mSVKASHAc8SPJB0+BheR6RJAxxxkY/P/wD3bVZ4kur06SJ9Fq8umy28gSGSlRIPnklYKFA+TyBH2Gpbb9J3Qu+dTJtUuysO06K63KbWoNRWSQoe4pZSkvHtgBWUj7a0vhTGqSGmEEMZMhOw103Avxb1Wbxyglnm60jxlG2vKdSGy44hsKSnmoIOABjPyTpM9P8AcFEj0vdXeq4KnGgUe4r3mKRMkKw2iLECIrZKh/SVBX++pXvpfTm3219ar1NQt2sSU/uyjMAe9+pSVekwlI+TlRV+iTrF1jZKTTel9Ox1DlwWp0Sjx4jkmU76LC5QcS4+ta+4TycUs5+5GvWsOBEJk7/hZKFkb52xSusHEAn3TBufc3b6ynIiLpvGl0pU9r1ov1LxT6rWPxpwCMdx31lLfuGh3jSWK5a9Vi1OnyuTbUqMebbhCuCsHA8K7ePg6qrc/wDxllb07fQKnD2/kV6LSpkanIZfVNgKYQ2fUMgEEhftBGBjP207NstzZE/Y3/iZcsSmU9ynRqlIktQGPRjp+mWoDigeCSkZ/XVynlc94B7rrYtgcdDTxysN81r63tckD8JIpetmz5+93Vq7BFTrtIuaTQrfaU6tLbKmktMZISRy5OKyeXbijwCc6yP7LRdXvPdzdfcusinqlLp9OivrjxkMYefeedV6aEJCUpUGkkgdzhBOfOlfbFTtDbzpSqN37hXDPu6mbvTXVu2/Tg00im1LkpZWZKsqZdQUAqChhRxhJ1aD9lVZ6aPsRXbyMd5s3Tc0p2Ot3spcWMhEdB7Hir3oe9yQMnI+BrqVJDYCOSbLPxnRXTOqyXx1Z3JYN0rpVRspqa+u4P3LHttgKbq7rS8+lIQ4tfoOBaUF0JGAUqCefJJ1ZzVUuqmU3WeoHZm00ONqNMardyvo4q5IDTCGWjn8PErcPbzlI/vy2AE2KeTYXTz2y3p2+3YiLctWs8ahHH+NpE1H09Rgq+Uvx1e9Hf57pPwTqdap1clkUK43otXkIlwazAT/AICtU2QqLUohx/Q+j3EY8oXySe+Rpn9M+6V33dVb422vWoNVefYMqBHbrCWAw5Pjyo5dQXkJPEPJKVJUUgJV7SACSA57MuyZHJnT20aNGo1IjVZN94yYfUNbc1ckn972bUYiGfT7BUaYw6Ty+ch7x8BJPf4s3qu3WG01b0GxN2X3XERLUuJEWpq58Wm4FQQYrrq8nGEOKYVn4APxnT2Gzgmu2KwJTyZTzPtWM/kNenYGoN0PqIvS3g2hKLptumVxteAFKeiOORXh9yMOMn8s9/I1BZO8O3zcxVMo9ZcuOa2eKoluxXKm6DnHlkFCf/MoDXh2kvOrX7vxtpedItyXRKSxNr9uSjUpbaZr5+lcccYVFRyLXpvRkqytWe/Yd86nkabG6ghvfVXm1Vv9pDtircPpirdVgwDJqdmPtXHF4YCw21lMkAn49Bbpx8lA/LVoxrpnQotRhvwJ0ZuRGktqZeZcSFIcQoEKSoHsQQSCPz1Xa4tIcFZWpDaq2oG6/SzN2D2cv6nO3Y9LXXa7AqkZ2MuVhaClqKvJTwSpLYLhzn5CQdWR2kqH/HnYujRrkqdco9ZpL37rraKdMMOYzPgn01trIz2VhKsd85znVT7T2yf6devJmxZldgUakW9VXJcedOlpjsroz7SlMI5LI5KKFpZ4gnKmyfg6cdk3HfWzXU9cSr+t40eyd3KqpdJmolIkQ25yUgMKLiCUpcdSClQOPxpPfGddOQCRotzqkzGNwLDYjVOm3+n2zaA9W5q67c9Tk1+kuUSXIqlT+ocTFX3PBRSCFD4OTj7antu0KnWxb9PtanNqXBp0RuA0iSv1FLaSjjhZwArI7EY751472vu0NuqQuu3tXo1JhpUUILvL1HXPhppsAqccJ7BCQSTpG3Tf+8Ny3FR68mRce2O1U99mnPVV2PE/e/1K8+g+pp1KjFiurKG1FzKgeJIAVnVOKEWu3ROnq56zzTPv/lvwuzbV5exm58zYCsKW1bVecfrG38xxftKF+6RTCo/1tqypI+QcfI04a9Q49x0OVQ5ZcablthPJP421AhSVDPjCgP7E6gtwWczvPbdc2l3Empj3faEuPJiVuG2GXW3FpUuFVGUA/wAsrCVJcbHbKFgdik6xm0m7tberTmze8TKKVuJS2xwKRxjXDGT4mxFeFEjBU2O4JPb4GfxnDhOx0gG+h/lSU8zgQW7hYl+wrwZfdjuUGS64hzHJpI9NR/1A58fYa7nNtLxRD+oNNUVLJBbS8kugfHb76d4WoYPcEeASdclQxlR7nvnAOvLT4Jw9zi5z3XPbhaL+o6tti0D6quPoyaXUELejlp6KpLgadQQAsd8H7eNK+u9N2ztwVKdVZ8G6GZFTkOynwxWhx9RxRWsgFo4GT41dGq0um1tlUWqw2nklOM8fenPyFec9tJ6/7fq1PumfUZUJmPSn3GmoHpdkEBscis/K1K5Ej/p1y5qLEvCkUk9DPZhIuANT76ELowV1PjDxHMyxSGjdLGyTJJXT7okhf/i13iAc5yODQJ/v41J7U2S2rtqtwKpbdoSVVSIvEIz6s7LbbdPZK/SX7SoE5ST4PfUt5D0kkjt3+NHFKm/cAVA4PtBz/v5Gfj7az/8AV+MzP6c8xyO0Nu3PZdRuGU8QJibr7pkDaifJo7aJc2JFqv1ZcfkDm6pUfiQpHY4CuRB5fkRqH3dbCrQnQYEic3JcnMvPJDY4FKUFIwQTnJ5Zz406bTqcyq0CnTZ0RLD7rYBQn8JP4QQn+kEd8fGlJX5zG6N+xzaVJeLEWC5DeqT0L0VPuB85AKveppsJ7HsFFXbOtfiuC0U1B1qVnnIGXufU+q4OH4jUmodHM6zW3v6AKLEJUpJVkjPf5zjyD9/0097DlS5tp0xc6G0zIShTYS216aFBJ7KSnJ45HfPjydYJ3aGhqp4itzH0zSMCR+IKPjsj4HfzqE1isVrc6UvYfaeuSW6VS0iLeN4tkqEBo93IMRY7LlLHtJBIaSe/fXQ8F+GcQo6twl0YdbiyhxrEqeshbk3BWStcp3y3havVohdi7ZyXY9GXx/l1evkcHZCD/U1HTlCT4Kyojxpz3Bb1FuijS7cuWlNVGlzkBuTFeB4OpBBAOCD5APY/GvFSqdaW2tns0mntxKFbluQylHJYQzGYbTlSlqP9ypR7knPk416rer8S6KHAuOnszGYtTZTIjplsFpxTSu6FlJ8BQwoA98EZA17I2PK2zRoNFkOo4vEjdCFHbW2V2ksysMV+1tv6VT6jFCwzIZDhU2FJKVYClkdwSD20s+oNu06Vbtl9N9vssUVjcmvtQX48X2+hT0u+tLWBkkFwjgD/ANR0+ZU2LT4z0yfJaixozanpD7isIbbSCpSifsEgnVOKk7tzuCxWus7eCbVXrZpc0U+xaNClrjuKbjOcWnSpBClOOvBSgMgADKsjOrNJCL5wNeFNLUzzC0ji73N9tvtwlv1c7uTaFcM/ps2kocChWzRVMU+TDhwGiuozlpSUJKiklXErSkK/EVEkkdhravsVtvG2i2etDbeOgJNApMeK+Q4VhcjjyeVk9zydU4f76119Idunq16u5e/VRsCJRqFaAbqM9CJa5Dcqr8eMMqKsD1UpHrLCRxy2gkAkZ2nDtorpLuEfbf3SNblXOqhX9N/iPq2umeUOGPZVo06goStRKfqprq5bqkDAwfSSwCQSDgfYjVuX3mo7Lj760obbSVLUo4CUgZJP9tUr2tnJumBXd0VtuIN/3BOrrClAFSoYX9PEHYAEBhlB/wDMfPc6qRC5umynyqaDKspBVj4z5PbWY6SKeiRcO8N3oZjAVC8UUxLiAfUWmFBYbIUfBSFrXjBPlXjWEkTItOjPVKWsNx4Ta5Ly1K4hKEJKlHJ/IHU66NqFOpOwFv1eqsvNT7qdmXRJQ6okpVPkLkITjPtw2tsY/XsCcakkAyZu6ihFiU7dGjRqurK6JqJLkR5uG8ll9TaktOKTyCFkHiSPnBwcaoHtjRIW6NoQrp3dTULsuuFJl02rpuCWuU1HqMZ9bT4aikhhlJKQQlKMAKA741sCPcapdcFDXtR1KXZaLv8AKpG5gVeVEcUoq/x7aUt1FgZGMk+m8AMnClH41JEQHKOS+XRSeGzHhxBAgx2YsVscUMMNJabSMfCUgAf7agO39LnW11jWvTnEFu3rrNUuSIQ5xCK21A+nkNAf1BbJ9bH3BPxpgBSePZGCR8qxqLbk21VbiocadajjLF023OZr9uvuD2IqEdXJDa/u26OTSx8hwfbT8xAI7qNmiulo1Ctm90KNvHtxRdwKKlTKaixiVEWCHIUtBKJEZwHuFtupWg//AA58EamuoFYVLf2l3TMvdbbhrdi0KQZN1WUytUhplALk+lH3PN4xla2u7qB/+YB+LVXdkWtwN4+iy9rChUeZcU6m1Nhq1PTeQHUqHB1XpuOKGEtErwrPYLx41tyWhK0lCgCCMEEZ1qI67el24em3cFndvah6bTLKrU5LrLsJ9TZoNScUSWRg59JxQ5NnGApSmyMcQb1LK0jpPPsi11Yjpp3dqN701W3O6lMcpe5FnBpM2LUo4bfksAYbmtBWcnjgKKD2PuyQrUB3AuTc+8nNyXaJdtIfnJiVGjqsOelwPQaOw4lLtQShRDD0lxHNaPWITx4cDnUbub/jZvXs5tBv9tnbcmRuTQnpTMybDS00p2IglB5BakhxDi0Z4dweS8Y7ab1iX3YXVDbL1l35RplLuShvNLuS0pMh2IsLb/8AEQClUiKT34qykdgfjMzyGOL7fRQA2NwoF04XraVj1Kq1dz+LKrZ11yYMKj7jXElxKpK0NJDUCR6hPptoUVJQ+AltSlcSQcEsvcJ3p+3+K9v6leMYVqmT1s0ypwlrYkwKgg9xFklIbW6lX4mkrOcYxnXu3jrFYkU+Lsnt5Q2HavdUNyIt92BzptEpQHFyS6kp9NWB2bZ+VAHGBnSmeq9K2Nq73TFaNqydwqMqlRagaFV6oyHlvPulpxEPCCoOKV/PX6pAaA5IPfUJAkN+SjMQbhSH/ijudsGv9zdQ9OerVtJWGod/0iKpbYRnATUYyQVMuD5cAxnJ76dVvXLb12UpqvWzWoFXpslPJqXDeDrRH6pzg/kcHUd2Kqc+Rt+xZl5XhRbkuuietBrTEaUJLjKQ6Q2y8FgLdKW+KS4U8VlOcnzqOXD0q2EqtP3TtXcFb2zrrvuVItqRwivK85dhqy0rv5xjzriVmDQzvJBynvwpWy3+ZNj1EkEpHkeUk6xFz2/FuikuU+U56Sg4h5p35bdQSUq/MdyCPsdKhyN1i2OC2qBYW50FsZStl9dFnqA+6VZaUfvjye+vpW/O4lKATdnSxudDcR29Wmsx6k1j54rQoEgfprPVfh2omjdH8wOm4VmGXpvEjSsZOpNQgIU3UYDscNq4qUWjxyD5SfBH2OvTb1ty7onOQIQS2EJ5uOKB4oR4z+v213u9Q7M+OqI5sDvBIDicei5aSvdnyDleP76j9AuLcYVNVQtDpbv951Lilwl16oxaTHYBGMKPMqWB4wQf015+P9NatlbGQLx311Gi048QNdA4O0dwrDw2W6fBZhtvKIjNJbQtRKScDGdYS9L7sTbKlKrl6V+mUKIo9lv4Qt9f+hpAHJ1RPwkHJ1AmrV6q70cSK5d9m7a09wYW1Qo66vUuH2D72GkH8wk6k1jdPe2lk1lN1Sos267qHc3Bckkz5oP3bC/Yz+jaR+WvUKPw6GW6522A7e6yZnBJeDqd/VQ4u7pb/wAZbcVmpbZ7bOoUuTPmD0K9WmCDyS0hXaDHUPLi/fxPYDzpu25TbA26seNGtoUqj2pS4nrtOtOj6Ztnyp1TmTzUfJWSVKPz8ahvUFVLZrFrnbF69hT7quF1ldGgsLbelzJDSw622tha0hTCyni4FlKSnPf4Mf2qqszfS15dWut6LRbgt6S/Sf4WYgYiW1U2gQh52O5/3hwf5iOf8pIPsGe+tRBTtijGUABVnEybmyiW4279Cr24VOo27tqzo+07kZt5SnUlTKpTyyIrtaaT3jxnRyUy2s9yfUcA7AMWxtqrt2tuOns7bXgKjttOUVSrfq7ypLlMSpKih2myclSmyopBZWSnByk6h1u7G3pI3Bi3HeVqWw1PdkvJuqu0upuLjXjAdaUhceVTHgeLqlemoHPFspPE4IGub83JVbcqldLHTYzFXdSYhil8uqXFtiA2Pc66o5JdAUAlPcpynPfA1YeRIMjNuUluAvje6vVvfi8JPTHtpXGoEaMwmZfVcALiIMXkOENsAjm4tWOQz2Awe2dV73Qk7Y1iwaD0gbH1+5r4r8C50u0d5yMyIjkpxSkuxvURjLaStxfMJUlASvuQCdSCQ3tB0p23uTZDe/c+t3zd1EXBmhql+oiFNwpQK3WyVIUouLSQpRXlQJHgasb+zh6OZe1FDRvbuZSlRrursINUulyWcO0SEo9+YPiQ6Anl2BQgBHlTg1M6YUzQ8b8fypQ2xsrJdNGw9B6c9oqPtvR1tyZTCTKqs9LYQZ09zu88R8JzhKAc8UIQnJxnTU0aNchxLjcp6iW7fq/8LLw9BtK3P3DUOKVeCfp19j3H/wA9UF2tsFVeiTrn2qvWtWVQ2WIdMo7FNUmRAmPMMJ+rluRH+TakqeUUDgUfgUfnVu+qe/ZVFstnbW2nAbo3C9ajwcZ/wcUoxMnKwPwstK7ZIytbY+TpZ2xbdIs23abadvxUxqZRojcGGyBgJabGE/3Pck/c6ngdlBUEzrCw3SY3CldQCbamWTeNp0eu2/WCzT6jc1qeqmTDp63UiU45TFclqV6PMD0VK7nONXr2r3C2uvy22htXclMqVMpSEQvQiLIXDSgcUNONKw40QE4CVpBwNIslSsLAAUD2we/L418dMtAbvTfC994m2Gm4FvRU2PT32muBnvpWl+c8tY/zAhz02Ucs4KXMYzpZRcZkkLiSQVavRo0arKwjSQ6t9t6zeu2rd02XCTIu+wpqLkojYSorklkESIieOSfXYLjePBUUfqHfrgjIxpQbG6FUC0rqpF72zTLut94vU+rxkS2DkZSFDuhQ+FIVlKh8FJ1ha1uxt5RLog2RUboiIrU55LIYby6mOpXZAkLTlLPJWAnmR3IHzrvvG009O+8DtFbbEewdyai5OoDiUhLVJrqhykQD8IakYLzWP+Z6ifsNIndrZqj2fWY1WpUVMyn3PWvpIlvsuinpeqElQcKZM4HkYqVM80tqBUFkpB0+VxFnN2V3C6OnqpjFO4g20t34T1tS8x07bqSLynSXGdur8kNsXGhRw1RqypQQzUzk+xl4fy3yMYX6ajkaumDkZGqH2Pd3/EyHdVn3rQaM5Ioz4pVYagSDMpstDzXLCHFAHAGUqSrukgHTD6d91qptdcdP6fdyKoqTRJnJmxLjmySpySlJyKRKWrzKbT/lLzh1tAH4k4Uz5hmCqSQvp3mKTdWu1h7utG2b8tuo2feNEiVejVZhUaZDlI5tvNq8g/Y/IIwQQCCCAdZjRpE1acOpvpo3k6LrwZvnbW6bgcsBL7YplZTKUs0xSlnjDmozgo8JS4U8HOWFcVnvPLqtO/eo2LtTvxtbcdt2huAqiumouOVNLEh5aV8WghtIUtxPJC/xAp4KAwQBraLWqJRrkpUqhXBSodTps5pTEqJLYS8y+2rspC0KBSpJ+QRjWr/q1/ZlXFZ8h3cPpnhzqzTEuKdftoOcp1OGQQYS8hTyB3AbKvUQAOJX4F6GoDiBIde6aWpq2P1F1Sj1iJtb1GUmPZV4ugKiyg6FUetDx6kd78KFk+W1ds+CPGpJTtof4Nua6rvs6ppkm4ZLtddoNSgR5CHar6JCFtS1gusIUsJGEkgd+JGqa0/eHaLdDZm3bJ6p7jul6u2pXJLSDToKl1BccNhCUylrT7D3IUPxq4AkZGmfTLyqG0218jdbpy3Rc3G29oSm26vbFyrK5dLaJA5MPgJeZCcgltYIKfcknGpHxgHM3/xRuZY7qQ7Y0tPUJX2H9w424jVbspCFVipurZprX72Ugh2nR1tJTJYTHKwriHFIUEpKvxDM43J3Av3p9jR6nJmS72thMCbLkSqqwhuTF+n4kMiWyAHHVpKij1WwFFABVk51jNuOsLZG4sMVxmVt7Vqo99QuPXoaojMp8pCStMriGnVKASOSilRAT9tZTcXpxtvee6he1Yu5+dQJrMFl6Cy03IbLMdRc4RnwoiOh5RHq4BUoJAyBnSZnDVw0QLFy827G71xt3ZYtk06jXtRKfc0t2a7OobLEudUaW3F9XMVLZUto81tc+SQoJJ46kVP382wtCkxIl63jccR5ChE+vuW3ZcF6S8SeIUUsBsuY7dgCceDrHztna6rc+oXLbbtOtqk0qxpds2mqO4VKh1CWsqekBvuUIRhsJwcnBwBpbu7W304nZ+25m0T1NmU65qdIuqsw60JseYiClbhluJCsn1HFcuboDgUePcAaaGxOAJ4Td1P7n6qrMF60CyLUvu3Go9YhzJcuuz1OuMQ1s8QmP6A4KU6vJUAogAD514Lh6kV2FcVtvVStUu67UrMv6Co1Wl29OjOUtxQwwsKPNp9LivYEjC8ntnWf3SotcqXUPsfX4FIkzItMn1pVTfQ1lMZhcRICnVDsAVYAycnPbSevLbC+d1tur+Rcdq3JJ3OtS5+dImLmPtw6tFExt2N6DZcEdSEMHifb7eOcknStEAsbJ4aLXIVk7k3Deo9rfxdFtmaITSHnpT9YWKS3AabHuckB4F1KSfwhCFKP2GkDXt6d8Kvd9ds1VqyQqHRBc9Ng0yYqjfvCkIT/AIhz15CFyS7y9qG0BvI7qKdWZuOkUm66JPtu6aa3Og1iKuJOivK5IdbWkBxBI7nv8j7Z0tEbO7W7c1igbh1+6quzItNiTGh1C47gKwIbrPp/TLU7jkygdwgd+Xc502F4b8oumNtbUKM7mWPQ9wtgaWdtNuFTIV2yKbVphaaS5WIsZz3rltOPq5uSmyEjKl5xyI86ym0ezsbbCPQ90LrrCKHX2bVTTr0QiQkQqlJCwtEyUtZx6zYCgV5JJVrH1fqqplYTKo3T1t7XtzqhEHorkU6MpilRlAdg5IXxBwMe1IHbHjzpQtx7jvilXJur10SaxRLYtea3Cp1ltIXDjPyCkLCvSQrlIyCEpPM8sKJUANSsa8DK/wC3KWyYtU6g691C3pK2e6bqsKdDjMF6u3u80VCJGB4kQ2jgqcUo8UuKwPJ7DJ0oaNeHS90w3Bcrti7lXfcN4zaJMpD9TLCJkFMtZ5hwuJA94dCfwFQPfOSBrEUXe6l7kPXNtJ0u9L7lHuC86SqkszKNJSiUlnmOLkgJHpNNgcgpxSxxCvJxjVu+kH9m/amy8in7i7uPRLmviMQ/DjM5NNpC+IALaSB67o7/AMxYCRn2oBHIudLHE3X6Af3UjWgKB9BPQNUaRLpe/wBv/BUutHM6jW9NaC1xnVEKTOl8u/1GSpSGz/l5Cle/ARsUAx2GgDHYa51zZJHSuzO3T0awd73pbm3lq1O87sqTcGl0qOqRIeWRnA8JSP6lqOEpSO6lEAdzrKVCfCpUGRUqjKajRYjS333nVBKG20pKlKUT4AAJJ+w1Tm7b3k9Q92wbsV67W29CcTJtqC+1x/fMxOSmqvIUAoNJBxHbUO5BcUBkANaMxskccouigu3HeFw1Pd2/GHI1ZrzaWYFOcIzRaQlRUzD7dvVXn1Xj5KylOSEjEly2ewWDnsCM9tR6DeNsVW46laMGvR363SQkzYGSH2wocgriRlQx3JTkD51kZU6NBivzpUlliNHaW88+8vihttAypaj8JAHIn7amZYnKCq88cjTZ4sSsLuHcFepVOhUCymRKu66ZaaLb7HkfVLBK5Kv/AHbDYW8o/HAffVptqduqNtPt9RLAoQKo1IjBtTys85DyiVvPrySeTjilrOSe6tJTpasyXetYldRd00pyO3OjqptlRJTRQ7FpJVlyYpJ/C5LUEqHYEMpbHhagbMaSZ+Y2GwUsbMoud0aNGjUKkRo0aNCFD92trrW3ksGrbfXfFLkGptYQ8jAeiPpPJqQyr+h1tYStKh3BGqe09ibLm1nYHfilQJ90UWMhclTsfMS4ad29KpxgoffAcSO7ToV3wrOr5aVu/mxsLeagwHafV3KBd1tyFVC3K60jmqFJKeKkOI/5sdxPtcaPZQwRhSQQ5rgNDskOYHMzcbLXnWKHXtmbzhwKvf1RpViUhTNe+qpsdNPYfyVAwGorYIkyXFgZUpSvZkkDtpy2/dVkb/WhVLfrdAkRgtplydSJLifXjNu++NJacbJAP4VNuJOULBHYjv6YFScvCRVNuNyLdZt2/rbSpUqEttL4jlxCm26nTnFjDjCskpWO6e6F4UNIaVYd77a1ZVAsmhVynTqbGjRrWcoEMKjVuSMJcnVWT+AJAK8srACQrIye+mFpicLahaLqQY5TkT+WZg0Olvc7Xudzurk7O7+Vrb6oU3aXfisOTEy5CINsXo8nDVUyPZEqCh7WJowEhZwh/sRheUmz+c6pZWnrTrEb+BL2kW/KkViKlMijyH28SwUgr4NKPJScglJHceQQde/b/c/cHp7CKJWGavfG2kcpbZcHKRXbbYSkDhwA51CKgDOR/PQO2HABiVzQdWrOuzMNni34VxdcEA9jrA2Rflnbk23Eu+xLkgVyjzk8mJcN0LQT8pPylY8FCgFJPYgHWf1GlSC6ieijZHqMjSZ1wUQ0S6HUAN3HSEpZmZHgPDHCQnsAUuhRx2BT51RSb0ndV3RdU7mu7bu3KduVQZ9O+kVIhMKeW2hLocS8/TSebikcD+AuJHLPYdtbaNcYzqVkzo9tkLTLZvXJcd01YbfdSFm0K5bbqbqINUaVThHlQgtQRyLSs54lWe4QsfBzrMW3Y/TVtHcU+iM9ZFyUKtJmvIR/DzqkQoifUV6ba1BtaHFBPEKUft+Wtn+6XTzsnvXHDG6G2lDr60qSpEl+MESkcfHGQji6kfkFY1Uy+v2Q20lXK3NvtzLrtoqCiGJgaqbCSfty4Oj5z7yT279u9ltSw7i3smloOyXyJnW3R7vgUTbq8La3QtapwDUYVxVCGw1H9AK48XnWj/mZ8cOXId+3cDL7h70dW2ztvKua8Nk7MrlIY4mTOoNVkrDOTxCnGiOQTk4yAQO2fOo3Wv2cPV9a1hDb6w96LaqdtpnrnqprciXSVrdXxSckJWFIAHPiVBPIqOCTqO7W9LH7RTZe4jUqBa0eqwELW3Jpsm7Iz8Ge1xIyW3Vgj3cVJUAlXYZxkgSZ4XDNcX9kwxm97pv0bdTq8rNARWYPStR44dbDjUWbdPoSHEkZTlspyk4x+LB7/Go/Ym8vV3upUa1S6TtHZtms0CUYdRmXC9MUhl8AHghAOXDgg5HtwRk6Rtd2M/aU3LV11yq2xuAZjq+Y9Cux47TZJ/Chtt8JQkduwHx8nTAvHpX/AGju8FvUmzr4jUmLApDKy6/JuRhv95OFXtXI+m5FxxKMJBICcJye+lzREauH2ShnoFJ7ntzrauC4aXSo289qR7cnySzU6takdtr91NJQVqW6leVkYSUpIVjkRnA0ptwX+hX6t+iXZfW5d7VpBUy9cLFSemFt3wVp5EMkA57ISR2xk+dMLbT9lT1A0l5+TVd77etJupwlwpbdGZkzXXI7rZDjLoUWW15OEnz2yQR8vLbz9k9072wtiTfFVuW9XmlAqZlyhDhrxnALMcJVjBAwVnx+ZGmOmhA0Tg226qFefUJdkZihdP3RmzUp1JpNMjB2dQaWt+pT31o5LUW0pJYVyJ5qUM8iRywBpy7WdA/Utvfb9OZ6sd1qvS7ajyxUWKH9Q3Nq3qFPE5eILcbKVEED1CPsk62GWNtvYO2VHRQNvrOo9uwG0pT6FNhoYCuIwCopAKz+aiT+epJqB1U4tyt0CWw2UF2h2R2v2KthFp7YWlDosM8VSHG08pEx0DHqvvKyt1Zx+JRP5YHbU60aNVkqNeKs1qkW9S5NartTi06nw2y9IlSnktNMoHlS1qICR+Z1Ed0N6LI2njR0XBLfl1eogimUSnNfUVCoKHkNMjvxHy4opbT5UoardcL167w1duubplCaYw6iRSbNiPB6DCWnHF6U4APrZAUMjI9Js/gBV7i5rS4prnZQvZf24lW6hyYhgzKPtq07zYiPhTcm5+JBQ7IR2UzCzhSWVe97KSsJT7DBN3902duodMiuUCqT2a45JgLlU6WxHMJaGuZAU4QkPcclKDj8JxrGXBu4LkvKRtRt1VY0a4XI0pTdZqCMxW5bJH+HZSof4hechfH8AJIye2oPaGzdz7gya1W9wA9R2KzWVpue2TBLUR51jiWJMB0KJ5kgEvdgQpQxpC4/IzVdqhoI4T8ViBDWjUC+/uvLs3tgzf8AcKL5uK4LsuCFSnUOUOqVCbJgVBKuQUYrrCk+9AGCXG18FZAA7kB9WfaCupO9ZNqBsO7cWvNQm6JgB9OuzUHmKW0rHFbKFhJkkefa38qx0RKXdm911S9sttqi7TaVT8Rrpupg8k0tBAzBhKPZcxSfJ7pZB5HKilJuHZlnW7t/atLsu06Y1ApFHjIixI7Y7JQkeSf6lE5UpR7qUSTkk6cP022G6pV9a/EZzK4WA0A9Fl2WWo7SGGG0tttpCUISAAkAYAAHga+9GjTFURo0aNCEaNGjQhGjRo0ISs3z2Bt3emnQ5gqMm3rtoZW7QrkgAfVQHFfiSQezzK8DmyvKVeexAOq2Uu6butS5UbWb2UmLQLvWkiBJjFX7puRCUgqdguKAysAjnHV70d8ZGDq82ovuPtlY27drSbN3Bt2NV6VJKVlp0ELacScodaWnCm3EkAhaSCCPOnNdl3THszBa492tq6vTGr3uR9FBfptaqDNalXBIaddrdMZZ4ERIjYQcnknCFJUMBXuGp9s9dm7lxOSX9wrZjUpj3OoS605GlRAsc2EZOW5ILfcupIUlQUFDuNTS7dt93entt2Q6ir7m7fRwC1UWEB646S34P1LKEgTmUj/mN4dA/EhQGdYmXWEbmbfS521l4U19U9v0os5Tfrx+QV/MYfbPuRzTyQpJAWnOcZGgNyXcw3XQkxGSpgFNO0f9uwXTEt+MiuStwdkb+btW43lKTNnUcty6dUVjGUz4efTdV4944Oj4VpsW31iN2ypFM6h7TVaKslCLlphXOoElQz+J1I9WIo/6Xk4+yzqks2lX7sTGYpFKjwLfn3HUUMxqk1MDkam0lg80Q1yXUJYW8txS0tl0A8PaVd+zVo298+nsTaXc1r1yuSqGyyuvzKPTEJbp7Loy0iSyHV83eB5LSzzSAQR20jHseNd1NUYTJEBJA4PYb6jgDlbC6FcFCuikxq9bdZhVWmzUByPMhPpeYeQfCkLQSlQ/Q6yGqCUm2rKpd1TZW0W4DliXTx9aU1bNRZS25n3Zk01zkw4DnJJbSrue4PfTQonUDv8A2gtMa7rMt/cCCjA+soMj90VLj8lUSSpTDisZ/A8gHtgaXKeFy3EsJa8WPqrV6NIqldZuyasR72nVmwpwTlyPdVJehIQcEkCRhUdWMeUuEdx8nGmvbd+2NeSA7aF5UKuNkKIXTaizJSQk4V3bUfBIB+x0hBCW6z2jXHIH7/3GgKSfCh/vpEI4p/0j/bXOuMj7jRyT45D/AH0IXOjXBIHnUUvHdjbLb1tTl8bgW9QuJA4T6i0ysk4wAhSuROFA9h4OfGhClmjSDrHWLYj6FsbZWrdV+Su6ULp1NVFhBXwVS5XpthPnunme3g9swqu7rdQd7KeaTVKHt1TFkFLVKbFWqvDGCDIeSmOgqyO6G1FJHk6XKU0uAF1Yq+9zLC2ypX76vy6qfRYpIS2ZLuHHlHwhpsZW6o/CUJJP20hLh6idz9wFGLtfb/8ABdCc/wDxBcEUOVF9P+qLT84Rn4XIPz/l6Wcmk2VYUasbl1dubWqpT2FyahXJzhqlUUhAypIWrPHsR/LbCAB47aWN0dSC7hsO9ZdkByiz7ciU6ema49Gnc4ch5KVrDaVHi4lJJKCSR2BIJ0EtYfMrNJRVVcf0W2aCASeE4KbS7WtKrNPVKsKeuC5ZAiGqVmYH6jVXu6vT9VfwB3DSAltPwkaRt7b0w9z4j1ioenWhUxU5CIkSSEykXAhha2VRSW3G1NO+p3ShakhRx7iNZWpwd4t6rIZtWt2NCoU6NKZmJuKoKXHwUq5MTYjSOSkP4GVtrIHuxnGp5Hg2BtVVJUeLDfqt1XhP/eAp8KKJdUqcniEqUwyBltHYqySltPIkqGneaTbQLoRMpsIbnkGeYGw1BG+/bXt6LFWHt9VK1Z7cHeWC3KZolSROt5M1pqJNprDSE4LxjqKG/eFZAWfb+M99TqzrfvjqIqaoljTZVA2/Q6UVK8EDhIqSO/JikAggp5DiqSocU9wgKIOptZHTLcW4b8a4t/Q3Eoraw/EsWI+HGFEH2qqb6e0pQwD6CMMpIwfUxnVnIkSLBjNQ4UdqPHYQG2mmkBCEIAwEpSOwAHwNAIjFmLlzzSVUnUl+3ZYSwbBtTbK1KfZVlUhqm0mmt8GWUdySTlS1qPda1KJUpZyVEknUh0aNMTEaNGjQhGjRo0IRo0aNCEaNGjQhGjRo0IXHnSU3L6U7DvKozLwsuVJsG9JYJcrlDQlCZavP+Min+TLT9+aef2WNOzRo2QRfdUZumm7y7WwpUXe3bhu47cbTweua04ypsR1nHdUumqy+xjA5FAcbH3GsFbFD22vavr3H27vWeS66y/UG6BWC3GkPtJKG1SYwHJCkpwkpITkAZGtgWM6VO43S9spubUFV6tWe3TrgJK016iPLplSCj8mQwUqc/RzkPy064d8wTo5JITeJ1lQd3ZncKz6VAmQafQqi7ZUmo16NOpYWqtV6Y6Fhpp0KT7O7mV5WoEJ7DtrD0nc7eHayFVKHfMtclNiUWTUpMuYj1E1d+X6QgsBxQB9jrjgIBzhBz41bisdL2+dpOqe253ep13wckppl7wvTkIT8BE+GkKJ/NbR/XUFuQ7mW6wuk7rdOVyuwHF8HJVDaauSnO5OORbaAfQDnOVMjH++mOhB1jd9112Y65wyVcTXt0/ZQGldQVSpDFwUXcOlU+fUqIzTQ21brxkNVOTMb5JhobcJHrp78u5TxBOe2vLW670zVaBQbhuPb6C2/ctJcrDTkWhqMhmKhWHVvLicVICFJOT3HbOvttXSTcUuJTnFWlAfglz0adLDlIU244AVKLDnpH1cBOFHKgPGBr6m9Le39xUVECm3BU32YtDXSKQ+l1uUIPOQp/wBZCkY5nKigpPYoONPLJwLlN6uDTeaQOab/AOD7rNUMbXtNyp1nb1XdQWojcOoyTEvecyylt8D6d1SZClJUFHsM5BPYj41LH6pdVqymp8nqovSmFxB9MVWrU1xtaSfxBEhkJPjzjtqO1PZal1jcG1LwrSKW/Htiifu5UFUJTSX5SSksu8R7AhBypKFA8Se2sFvJtTdV8X9Q7voIpz8WnUmTT32n6kIj/qOOcgUrLDyePnI4576CX6+XZVWQUEkwjbKQLXN+/ZM5q9Ny1zG4H/aprKpTyUFqMI9E9VYUMpKUBjkrIII7dxrxuzbokTf3jM6nL7fVMm/RIQ1WYMZkyQMfToQ2zxDnb/LHuznOk5dOwt63HcVwzEU61IrFffojzFUclrXNpIhIQHBHCWhyKyFDPJIIAyMdte8bGXmKs3QXKnQjazF9LvVualx0VBQUCTG9Hhw5ZUf5nLHbxpMxtcNU/wADRZQTUW+3upWIW1N5Vl+2KvutXbxqMcSFvU2pXtMlBKP+flpLiUEAD3JGQPBA8awsS99h7YtKVf8At5YLVah051xubKolHbW7DDSAoreW/hxKCk+1WTyA7a9FpbS7hWpSf4Np96UBNCht1RqE+1RSuoPCVzCQ8s9khsr5ZbwVkAHzr7tHp+tzbqFJ+uu+sPwqlb4oFXanussxZTaUBCXE5ALXEcgnuT3wScaUGR2zUxjMLjJL5C6xFgORfX7hdVc6gLjhtlgbdSmJk+0pdy0NmTNTJVJUyR/KUlrKf8shzAOcDHbS5rV97t7hQZFH2/3EFyvs0WJdCZttw0w3okkOBLtOc4qKVFSVKKULPLKPd2OmnHunYm33LZo8Gv02tVa1o5p1EbgFysVFoKQEFKBHCypZSADkfGp3QKRvBdySnb7YaqU2I64n/H3U4zQ455DPqGOnnJWMf+7ScnGR3wPicdHmykgxSlpbGGAE832UD2esXcG06veLV6zKTUqRcj7VSaLKS045JW3wkB2PghoqScLAURzBI7HXnYtHYjadVHoUyFEqFdgl1mkxXI37wrDiXVlYZajMpK1oBPt5IIGPxDVgLd6Ub8uBHrbvbuyI7Kjk0ay2jTo4GAOK5bnKS5890lr47adO3Wze2O08H6Hb+zKdSOWfVktt85Ugk5KnpC8uuqJJ7rUTpbRtFhqqc1dVTucXOsHWuBoNBZV1t7aTfzc58LlRGdrLdVxP1MwNTq9JQR/y2AVR4h+OTinFp/0DVgttNktuNp0SH7RoCRU54AqFYmOKlVGce3d6S5laxkA8chI+EjU70aQuLt1Ua0N2Ro0aNNTkaNGjQhGjRo0IRo0aNCEaNGjQhGjRo0IRo0aNCEaNGjQhGjRo0IRrjA8650aELD3HZ1pXjBNMu616TXIavMepQmpTR/VLiSPgf7aV1X6M+mKsTTUHNnaJAkFxTpXSVPUzko4zkRVtg+BgHsPjydOnRpbkIVf3eizbdlDLdv3xuZQ0tKUrES75ToUD/SRJ9UcR8AY10SOj7EgLpnUBudFZ4AFl1+nSsqBOVc3YhV37ds47fnqw+jS53d00sa7cKvI6SJ4Vy/7Qm4J7Y7x6T/8A09dKOjuSZTbsrqL3OdZCsuMoXTGQtPyOSIgUn9Qc6sZo0Z3DlGUdlXtXRZYcuSHq3uXunVWQkp+mfu15lrJ/q/w6W1ZH/wAX651naR0c9NlIltz1bV06qyW+GHa0/IqZJT4ViU44nJ+Tjv8AOnPo0FxO5TlirftW2LTgIpdrW7TKNCbxwjU+I3GaTgAdktgAdgBrKYA+Nc6NNQjRo0aEI0aNGhCNGjRoQjRo0aEI0aNGhCNGjRoQv//Z";

function getActiveRBSELogo() {
  return DEFAULT_RBSE_LOGO;
}

const STORE_KEY = 'rbse_centre_v1_state';
let appState = {
  centre: { code: '', name: '', exam: 'माध्यमिक / उच्च माध्यमिक बोर्ड परीक्षा 2027', sup: '', inc: '', orderNo: 'RBSE/EXAM/2027/01', time: 'प्रातः 08:30 से 11:45 बजे तक' },
  schools: [],
  rooms: [],
  staff: [],
  dutySeed: 0,
  timetable: [],
  lastSeating: null
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState = { ...appState, ...parsed };
      appState.rooms = (appState.rooms || []).map(r => ({ active: true, mode: 'AUTO', rowSchools: [], ...r }));
      appState.staff = (appState.staff || []).map(s => ({
        present: true, role: 'INVIGILATOR', empId: '', subjectCode: '', posting: '', mobile: '', email: '', relativeInExam: false, dutyDates: '', ...s
      }));
    }
  } catch (e) { console.error(e); }
}

function saveState(silent = false) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(appState));
    updateDashboardStats();
    if (!silent) showToast('डेटा सुरक्षित रूप से सेव हो गया ✅', 'success');
  } catch (e) { showToast('स्टोरेज भर गया है—कृपया JSON बैकअप लें', 'error'); }
}

function showToast(msg, type = 'info') {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3200);
}

function switchTab(idx) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`tab-${idx}`).classList.add('active');
  document.querySelectorAll('.nav-btn, .bnav-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.tab) === idx));
  if (idx === 2) { renderRooms(); renderStaff(); }
  if (idx === 4) { populateSeatingSources(); renderShiftBars(); renderDutyPreview(); }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function shareOnWhatsApp() {
  const url = window.location.href;
  const text = `🎓 *RBSE Board Centre Seating Arrangement System v2.6*\nराजस्थान के सभी बोर्ड परीक्षा केंद्रों के लिए 100% निःशुल्क और ऑफ़लाइन वेब ऐप:\n✅ RBSE Nominal Roll PDF से ऑटो डेटा\n✅ सिनेमा-हॉल प्रीव्यू व Auto-Spread सीटिंग\n✅ गोप. प्रपत्र-22 नियमानुसार वीक्षक ड्यूटी व पावती शीट\n✅ सभी 10 आधिकारिक A4 बोर्ड प्रपत्र\n\nयहाँ खोलें: ${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function updateDashboardStats() {
  let c10 = 0, c12 = 0;
  appState.schools.forEach(s => {
    c10 += (s.students10 || []).filter(st => !st.nso).length;
    c12 += (s.students12 || []).filter(st => !st.nso).length;
  });
  const activeRooms = appState.rooms.filter(r => r.active !== false);
  const seats = activeRooms.reduce((acc, r) => acc + (Number(r.maxSeats) || (Number(r.rows) * Number(r.benches))), 0);
  document.getElementById('st-schools').textContent = appState.schools.length;
  document.getElementById('st-10').textContent = c10;
  document.getElementById('st-12').textContent = c12;
  document.getElementById('st-rooms').textContent = seats;
  const badge = document.getElementById('mob-centre-badge');
  if (appState.centre.code) badge.textContent = `केंद्र: ${appState.centre.code} • ${appState.schools.length} स्कूल`;
  renderShiftBars();
}

function renderShiftBars() {
  let c10 = 0, c12 = 0;
  appState.schools.forEach(s => {
    c10 += (s.students10 || []).filter(st => !st.nso).length;
    c12 += (s.students12 || []).filter(st => !st.nso).length;
  });
  const s1Dates = appState.timetable.filter(t => t.shift.includes('प्रथम')).length;
  const s2Dates = appState.timetable.filter(t => t.shift.includes('द्वितीय')).length;
  const availInvig = appState.staff.filter(s => s.role === 'INVIGILATOR' && s.present !== false && !s.relativeInExam).length;

  const html = `
    <div class="shift-pill">
      <div><strong>🌅 प्रथम पारी (Morning 08:30 AM)</strong><small>कक्षा 10: ${c10} | कक्षा 12: ${c12} (${s1Dates} पेपर)</small></div>
      <span class="badge badge-indigo">अधि. ${Math.max(c10, c12)}</span>
    </div>
    <div class="shift-pill">
      <div><strong>🌇 द्वितीय पारी (Evening 02:00 PM)</strong><small>टाइम-टेबल में दर्ज पेपर: ${s2Dates}</small></div>
      <span class="badge badge-amber">${s2Dates ? 'सक्रिय' : 'सामान्यतः बंद'}</span>
    </div>
    <div class="shift-pill">
      <div><strong>👨‍🏫 पात्र वीक्षक (Eligible Invigilators)</strong><small>संयुक्त छात्र (10+12): ${c10 + c12}</small></div>
      <span class="badge ${availInvig > 0 ? 'badge-green' : 'badge-amber'}">${availInvig} उपस्थित</span>
    </div>
  `;
  const hBar = document.getElementById('home-shift-bar');
  const sBar = document.getElementById('seating-shift-bar');
  if (hBar) hBar.innerHTML = html;
  if (sBar) sBar.innerHTML = html;
}

function suggestAutoGrid(capacity) {
  const cap = Math.max(1, parseInt(capacity, 10) || 24);
  const presets = {
    16:[4,4], 20:[4,5], 24:[4,6], 25:[5,5], 28:[4,7], 30:[5,6], 32:[4,8],
    35:[5,7], 36:[6,6], 40:[5,8], 42:[6,7], 45:[5,9], 48:[6,8], 50:[5,10],
    55:[5,11], 60:[6,10], 64:[8,8], 70:[7,10], 72:[8,9]
  };
  if (presets[cap]) return { rows: presets[cap][0], benches: presets[cap][1] };
  let best = { rows: 4, benches: Math.ceil(cap / 4), waste: 999 };
  for (let r = 3; r <= 8; r++) {
    const b = Math.ceil(cap / r);
    if (b < 3 || b > 14) continue;
    const waste = (r * b) - cap;
    if (waste < best.waste || (waste === best.waste && Math.abs(r - b) < Math.abs(best.rows - best.benches))) {
      best = { rows: r, benches: b, waste };
    }
  }
  return { rows: best.rows, benches: best.benches };
}

function exportBackupJSON() {
  const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `RBSE_Centre_Backup_${appState.centre.code || 'Data'}.json`;
  a.click();
  showToast('JSON बैकअप डाउनलोड हो गया 💾', 'success');
}

function importBackupJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.schools || !parsed.rooms) throw new Error('Invalid');
      appState = parsed; saveState(); initUI();
      showToast('बैकअप सफलतापूर्वक रीस्टोर हो गया ✅', 'success');
    } catch { showToast('अमान्य बैकअप फ़ाइल!', 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
}

function exportStudentsCSV() {
  let csv = 'School,Class,Stream,RollNo,SH_ID,Name,Mother,Father,Subjects,NSO\n';
  appState.schools.forEach(s => {
    ['10', '12'].forEach(cls => {
      (cls === '10' ? s.students10 : s.students12).forEach(st => {
        csv += `"${s.name}",${cls},"${st.stream || ''}",${st.roll},"${st.shId || ''}","${st.name}","${st.mother || ''}","${st.father || ''}","${(st.subjects || []).join(' ')}",${st.nso ? 'YES' : 'NO'}\n`;
      });
    });
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `RBSE_Students_${appState.centre.code || 'Export'}.csv`;
  a.click();
  showToast('CSV फ़ाइल डाउनलोड हो गई 📊', 'success');
}

function resetAllData() {
  if (!confirm('चेतावनी: क्या आप इस ऐप का सारा डेटा मिटाना चाहते हैं? पहले JSON बैकअप ले लें।')) return;
  localStorage.removeItem(STORE_KEY);
  location.reload();
}

function escapeHtml(str) { return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
function formatDateIN(iso) { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}-${m}-${y}`; }
